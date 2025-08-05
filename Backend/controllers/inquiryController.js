require('dotenv').config(); // This line is crucial for loading your .env file

const axios = require('axios');
const xml2js = require('xml2js');

// Use environment variables for the URL and credentials
const soapUrl = process.env.SAP_SOAP_INQ;
const username = process.env.SAP_USERNAME;
const password = process.env.SAP_PASSWORD;

// Create the Basic Authorization header
const auth = 'Basic ' + Buffer.from(username + ':' + password).toString('base64');

exports.getInquiryData = async (req, res) => {
    // Extract the Kunnr (customer number) from the request body
    const { IvKunnr } = req.body;

    // Construct the SOAP request body
    const soapBody = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:soap:functions:mc-style">
        <soapenv:Header/>
        <soapenv:Body>
            <urn:ZfmSdInquiryData>
                <IvKunnr>${IvKunnr}</IvKunnr>
            </urn:ZfmSdInquiryData>
        </soapenv:Body>
    </soapenv:Envelope>`;

    try {
        const response = await axios.post(soapUrl, soapBody, {
            headers: {
                'Content-Type': 'text/xml;charset=UTF-8',
                'SOAPAction': 'urn:sap-com:document:sap:soap:functions:mc-style:ZWS_SD_INQ_DATA:ZfmSdInquiryDataRequest',
                'Authorization': auth, // Add the authorization header here
            },
        });

        const xmlResponse = response.data;
        
        // Parse the XML response to a JavaScript object
        xml2js.parseString(xmlResponse, { explicitArray: false }, (err, result) => {
            if (err) {
                console.error('Error parsing XML:', err);
                return res.status(500).json({ error: 'Failed to parse SOAP response.' });
            }

            // Extract the relevant data from the parsed object
            try {
                const inquiryData = result['soap-env:Envelope']['soap-env:Body']['n0:ZfmSdInquiryDataResponse']['ItInqTab']['item'];
                res.status(200).json(inquiryData);
            } catch (parseError) {
                console.error('Error accessing nested data:', parseError);
                res.status(500).json({ error: 'Invalid response structure from SOAP service.' });
            }
        });
    } catch (error) {
        console.error('Error making SOAP request:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to connect to SAP RFC.', details: error.message });
    }
};