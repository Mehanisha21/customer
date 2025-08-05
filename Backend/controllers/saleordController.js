require('dotenv').config(); // Load environment variables

const axios = require('axios');
const xml2js = require('xml2js');

// Use environment variables for the URL and credentials
const soapUrl = process.env.SAP_SOAP_SALES_ORDER;
const username = process.env.SAP_USERNAME;
const password = process.env.SAP_PASSWORD;

// Create the Basic Authorization header
const auth = 'Basic ' + Buffer.from(username + ':' + password).toString('base64');

exports.getSalesOrderData = async (req, res) => {
    // Extract the IvKunnr (customer number) from the request body
    const { IvKunnr } = req.body;

    // Construct the SOAP request body for ZfmSdSalesData
    const soapBody = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:soap:functions:mc-style">
        <soapenv:Header/>
        <soapenv:Body>
            <urn:ZfmSdSalesData>
                <IvKunnr>${IvKunnr}</IvKunnr>
            </urn:ZfmSdSalesData>
        </soapenv:Body>
    </soapenv:Envelope>`;

    try {
        const response = await axios.post(soapUrl, soapBody, {
            headers: {
                'Content-Type': 'text/xml;charset=UTF-8',
                // Ensure SOAPAction matches your RFC's action for sales order
                'SOAPAction': 'urn:sap-com:document:sap:soap:functions:mc-style:ZWS_SD_SALESORDER:ZfmSdSalesDataRequest',
                'Authorization': auth, // Add the authorization header
            },
        });

        const xmlResponse = response.data;
        
        // Parse the XML response to a JavaScript object
        xml2js.parseString(xmlResponse, { explicitArray: false }, (err, result) => {
            if (err) {
                console.error('Error parsing XML response for sales order:', err);
                return res.status(500).json({ error: 'Failed to parse SOAP response for sales order.' });
            }

            // Extract the relevant data from the parsed object
            try {
                // Navigate through the XML structure to get the sales order items
                const salesData = result['soap-env:Envelope']['soap-env:Body']['n0:ZfmSdSalesDataResponse']['ItSalesTab']['item'];
                
                // Ensure salesData is always an array, even if only one item is returned
                res.status(200).json(Array.isArray(salesData) ? salesData : [salesData]);
            } catch (parseError) {
                console.error('Error accessing nested sales order data:', parseError);
                res.status(500).json({ error: 'Invalid sales order response structure from SOAP service.' });
            }
        });
    } catch (error) {
        console.error('Error making SOAP request for sales order:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to connect to SAP RFC for sales order.', details: error.message });
    }
};