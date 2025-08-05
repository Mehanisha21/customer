// controllers/loginController.js
const axios = require('axios');
const dotenv = require('dotenv');
const xml2js = require('xml2js');

dotenv.config();

const SAP_SOAP_URL = process.env.SAP_SOAP_URL;
const SAP_USERNAME = process.env.SAP_USERNAME;
const SAP_PASSWORD = process.env.SAP_PASSWORD;

// Create an XML parser instance
const parser = new xml2js.Parser({ explicitArray: false });

exports.loginUser = async (req, res) => {
    const { userId, passKey } = req.body;
   
    if (!userId || !passKey) {
        return res.status(400).json({ success: false, message: 'UserId and PassKey are required.' });
    }

    // Construct the SOAP XML request body based on your WORKING Postman body
    // *** IMPORTANT CHANGE: Using SOAP 1.1 namespace for the Envelope ***
    const soapRequestBody = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                          xmlns:urn="urn:sap-com:document:sap:soap:functions:mc-style">
            <soapenv:Header/>
            <soapenv:Body>
                <urn:ZfmSdCustomerLogin>
                    <ItTab>
                        <item>
                            <Mandt>100</Mandt>
                            <Kunnr>${userId}</Kunnr>
                            <Password>${passKey}</Password>
                        </item>
                    </ItTab>
                    <Passkey>${passKey}</Passkey>
                    <Userid>${userId}</Userid>
                </urn:ZfmSdCustomerLogin>
            </soapenv:Body>
        </soapenv:Envelope>
    `.trim();

    try {
        // Log the request details for debugging purposes
        console.log('Sending request to SAP URL:', SAP_SOAP_URL);
        console.log('Request Headers:', {
            'Content-Type': 'text/xml; charset=utf-8', // Changed to text/xml for SOAP 1.1
            // Keep the SOAPAction as it was, assuming it hasn't changed
            'SOAPAction': 'urn:sap-com:document:sap:soap:functions:mc-style:ZWS_SD_CUST_LOGIN:ZfmSdCustomerLoginRequest',
            'Authorization': `Basic ${Buffer.from(`${SAP_USERNAME}:${SAP_PASSWORD}`).toString('base64')}`
        });
        console.log('Request Body (SOAP XML):', soapRequestBody);

        // Make the POST request to the SAP SOAP service
        const response = await axios.post(SAP_SOAP_URL, soapRequestBody, {
            headers: {
                'Content-Type': 'text/xml; charset=utf-8', // IMPORTANT: Changed to text/xml for SOAP 1.1
                'SOAPAction': 'urn:sap-com:document:sap:soap:functions:mc-style:ZWS_SD_CUST_LOGIN:ZfmSdCustomerLoginRequest',
                'Authorization': `Basic ${Buffer.from(`${SAP_USERNAME}:${SAP_PASSWORD}`).toString('base64')}`
            },
            timeout: 10000
        });

        // Parse the XML response from SAP
        parser.parseString(response.data, (err, result) => {
            if (err) {
                console.error('Error parsing SAP XML response:', err);
                return res.status(500).json({ success: false, message: 'Failed to parse SAP response.' });
            }

            // Navigate the parsed JSON object to find the status
            // Note: The response uses 'soap-env' prefix, so we adjust the path
            const status = result['soap-env:Envelope']['soap-env:Body']['n0:ZfmSdCustomerLoginResponse']['Status'];

            if (status && status.toLowerCase() === 'success') {
                res.status(200).json({
                    success: true,
                   
                    message: 'Login successful with SAP!',
                    sapResponse: result
                });
            } else {
                res.status(401).json({
                    success: false,
                    message: 'Login failed according to SAP response.',
                    sapResponse: result
                });
            }
        });

    } catch (error) {
        console.error('Error calling SAP SOAP service:', error.message);
        if (error.response) {
            console.error('SAP Error Response Status:', error.response.status);
            console.error('SAP Error Response Data:', error.response.data);
            res.status(error.response.status).json({
                success: false,
                message: 'Failed to connect to SAP service or SAP returned an error.',
                error: error.message,
                sapErrorResponse: error.response.data
            });
        } else if (error.request) {
            res.status(500).json({
                success: false,
                message: 'No response received from SAP service.',
                error: error.message
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'An unexpected error occurred while setting up the request.',
                error: error.message
            });
        }
    }
};

