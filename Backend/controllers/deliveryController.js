const axios = require('axios');
const xml2js = require('xml2js');
require('dotenv').config();

const getDeliveryList = async (req, res) => {
    const { kunnr } = req.body; // Assuming kunnr is passed in the request body
    const sapUsername = process.env.SAP_USERNAME;
    const sapPassword = process.env.SAP_PASSWORD;
    const sapDeliveryUrl = process.env.SAP_SOAP_DELIVERY;

    if (!kunnr) {
        return res.status(400).json({ message: 'Customer number (kunnr) is required in the request body.' });
    }

    const soapRequest = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:soap:functions:mc-style">
            <soapenv:Header/>
            <soapenv:Body>
                <urn:ZfmSdListDelivery>
                    <IvKunnr>${kunnr}</IvKunnr>
                </urn:ZfmSdListDelivery>
            </soapenv:Body>
        </soapenv:Envelope>
    `;

    try {
        const response = await axios.post(sapDeliveryUrl, soapRequest, {
            headers: {
                'Content-Type': 'text/xml;charset=UTF-8',
                'SOAPAction': 'urn:sap-com:document:sap:soap:functions:mc-style:ZWS_SD_LIST_DELIVERY:ZfmSdListDeliveryRequest', // Standard SOAPAction for SAP
                'Authorization': 'Basic ' + Buffer.from(sapUsername + ':' + sapPassword).toString('base64')
            }
        });

        const parser = new xml2js.Parser({ explicitArray: false, ignoreAttrs: true });
        parser.parseString(response.data, (err, result) => {
            if (err) {
                console.error('Error parsing SOAP XML:', err);
                return res.status(500).json({ message: 'Error parsing SAP response.' });
            }

            try {
                const deliveryResponse = result['soap-env:Envelope']['soap-env:Body']['n0:ZfmSdListDeliveryResponse'];
                const etDelivery = deliveryResponse['EtDelivery'] ? deliveryResponse['EtDelivery']['item'] : [];

                // If only one item is returned, xml2js might not return an array. Ensure it's always an array.
                const formattedDeliveryData = Array.isArray(etDelivery) ? etDelivery : [etDelivery].filter(Boolean);

                res.status(200).json({ success: true, data: formattedDeliveryData });
            } catch (parseError) {
                console.error('Error extracting data from parsed SOAP response:', parseError);
                res.status(500).json({ message: 'Error processing SAP response structure.' });
            }
        });

    } catch (error) {
        console.error('Error connecting to SAP RFC:', error.response ? error.response.data : error.message);
        res.status(500).json({ message: 'Failed to connect to SAP RFC or retrieve data.', error: error.response ? error.response.data : error.message });
    }
};

module.exports = {
    getDeliveryList
};