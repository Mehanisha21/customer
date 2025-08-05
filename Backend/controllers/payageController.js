const axios = require('axios');
const xml2js = require('xml2js');
const dotenv = require('dotenv');

dotenv.config();

const getPayageData = async (req, res) => {
    const { IvKunnr } = req.body; // Assuming IvKunnr will come from the request body

    if (!IvKunnr) {
        return res.status(400).json({ message: 'IvKunnr (Customer Number) is required in the request body.' });
    }

    const soapBody = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:soap:functions:mc-style">
        <soapenv:Header/>
        <soapenv:Body>
            <urn:ZfmSdPayageHd>
                <IvKunnr>${IvKunnr}</IvKunnr>
            </urn:ZfmSdPayageHd>
        </soapenv:Body>
    </soapenv:Envelope>`;

    try {
        const response = await axios.post(
            process.env.SAP_SOAP_PAYAGE_URL,
            soapBody,
            {
                headers: {
                    'Content-Type': 'text/xml;charset=UTF-8',
                    'SOAPAction': 'urn:sap-com:document:sap:soap:functions:mc-style:ZWS_SD_PAY_AGE:ZfmSdPayageHdRequest', // Adjust SOAPAction based on your RFC
                    'Authorization': 'Basic ' + Buffer.from(`${process.env.SAP_USERNAME}:${process.env.SAP_PASSWORD}`).toString('base64')
                },
            }
        );

        // Parse the XML response
        xml2js.parseString(response.data, { explicitArray: false }, (err, result) => {
            if (err) {
                console.error('Error parsing XML response:', err);
                return res.status(500).json({ message: 'Error parsing SAP response.' });
            }

            // Navigate through the XML to extract the relevant data
            const payageData = result['soap-env:Envelope']['soap-env:Body']['n0:ZfmSdPayageHdResponse']['EtPayage']['item'];

            if (!payageData) {
                return res.status(404).json({ message: 'No payage data found for the provided customer number.' });
            }

            // If there's only one item, it might not be an array, so ensure it always is
            const formattedPayageData = Array.isArray(payageData) ? payageData : [payageData];

            res.json(formattedPayageData);

        });

    } catch (error) {
        console.error('Error connecting to SAP RFC:', error.response ? error.response.data : error.message);
        res.status(500).json({ message: 'Failed to fetch data from SAP.', error: error.response ? error.response.data : error.message });
    }
};

module.exports = {
    getPayageData,
};