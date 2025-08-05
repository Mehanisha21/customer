const axios = require('axios');
const xml2js = require('xml2js');
require('dotenv').config();

const getOverallSalesData = async (req, res) => {
    const { kunnr } = req.body; // Assuming KUNNR is passed in the request body

    if (!kunnr) {
        return res.status(400).json({ message: 'Customer number (kunnr) is required.' });
    }

    const sapOverallSalesUrl = process.env.SAP_SOAP_OVERALL_SALES_URL;
    const sapUsername = process.env.SAP_USERNAME;
    const sapPassword = process.env.SAP_PASSWORD;

    // SOAP request body
    const soapBody = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:soap:functions:mc-style">
        <soapenv:Header/>
        <soapenv:Body>
            <urn:ZfmSdOverallSalesData>
                <IvKunnr>${kunnr}</IvKunnr>
            </urn:ZfmSdOverallSalesData>
        </soapenv:Body>
    </soapenv:Envelope>`;

    try {
        const response = await axios.post(sapOverallSalesUrl, soapBody, {
            headers: {
                'Content-Type': 'text/xml;charset=UTF-8',
                'SOAPAction': 'urn:sap-com:document:sap:soap:functions:mc-style:ZWS_SD_OVERALL_SALES:ZfmSdOverallSalesDataRequest', // Adjust SOAPAction if needed, based on your RFC's WSDL
            },
            auth: {
                username: sapUsername,
                password: sapPassword,
            },
        });

        const parser = new xml2js.Parser({ explicitArray: false, ignoreAttrs: true });
        parser.parseString(response.data, (err, result) => {
            if (err) {
                console.error("Error parsing XML:", err);
                return res.status(500).json({ message: 'Error parsing SAP response XML.' });
            }

            try {
                // Navigate through the parsed XML to extract the data
                const salesData = result['soap-env:Envelope']['soap-env:Body']['n0:ZfmSdOverallSalesDataResponse']['EtOverallsales']['item'];
                
                // If there's only one item, it won't be an array, so convert it to an array for consistent handling
                const formattedSalesData = Array.isArray(salesData) ? salesData : [salesData].filter(Boolean);

                res.status(200).json({
                    message: 'Overall sales data fetched successfully',
                    data: formattedSalesData
                });
            } catch (parseError) {
                console.error("Error extracting data from parsed XML:", parseError);
                return res.status(500).json({ message: 'Error extracting data from SAP response.' });
            }
        });

    } catch (error) {
        console.error('Error fetching overall sales data from SAP:', error.response ? error.response.data : error.message);
        res.status(500).json({
            message: 'Failed to fetch overall sales data from SAP.',
            error: error.response ? error.response.data : error.message,
        });
    }
};

module.exports = {
    getOverallSalesData,
};