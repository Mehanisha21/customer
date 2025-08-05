// controllers/memoControllers.js
const axios = require('axios');
const xml2js = require('xml2js');
const { parseStringPromise } = require('xml2js');
require('dotenv').config();

const SAP_SOAP_MEMO_URL = process.env.SAP_SOAP_MEMO_URL;
const SAP_USERNAME = process.env.SAP_USERNAME;
const SAP_PASSWORD = process.env.SAP_PASSWORD;

// Function to clean SOAP response
const cleanSoapResponse = (obj) => {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(cleanSoapResponse);
  }

  const newObj = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      let newKey = key;
      // Remove SOAP prefixes like 'soap-env:', 'n0:', etc.
      if (newKey.includes(':')) {
        newKey = newKey.split(':').pop();
      }

      // Recursively clean
      newObj[newKey] = cleanSoapResponse(obj[key]);

      // If the value is an array with a single item that is an object, unwrap it
      if (Array.isArray(newObj[newKey]) && newObj[newKey].length === 1 && typeof newObj[newKey][0] === 'object') {
        newObj[newKey] = newObj[newKey][0];
      }
    }
  }
  return newObj;
};


exports.getMemoData = async (req, res) => {
    const { IvKunnr } = req.body; // Expecting IvKunnr in the request body

    if (!IvKunnr) {
        return res.status(400).json({ message: 'Customer number (IvKunnr) is required.' });
    }

    const soapRequest = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:soap:functions:mc-style">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZfmSdCreditDebitMemo>
         <IvKunnr>${IvKunnr}</IvKunnr>
      </urn:ZfmSdCreditDebitMemo>
   </soapenv:Body>
</soapenv:Envelope>`;

    try {
        const response = await axios.post(SAP_SOAP_MEMO_URL, soapRequest, {
            headers: {
                'Content-Type': 'text/xml;charset=UTF-8',
                'SOAPAction': 'urn:sap-com:document:sap:soap:functions:mc-style:ZfmSdCreditDebitMemo', // Correct SOAPAction
                'Authorization': `Basic ${Buffer.from(`${SAP_USERNAME}:${SAP_PASSWORD}`).toString('base64')}`
            },
            // Prevent Axios from throwing error on non-2xx status, we handle it
            validateStatus: function (status) {
                return status >= 200 && status < 500; // Resolve only if status is less than 500
            }
        });

        // Check for SOAP fault or non-200 status from SAP
        if (response.status !== 200) {
            console.error('SAP API Error Response Status:', response.status);
            console.error('SAP API Error Response Data:', response.data);
            return res.status(response.status).json({ message: 'Error from SAP API', sapResponse: response.data });
        }

        const parsedResponse = await parseStringPromise(response.data);
        const cleanedResponse = cleanSoapResponse(parsedResponse);

        // Navigate to the relevant data part, adjust as per your actual response structure
        // Based on your Postman response, the data is under EtCredit.item
        const memoItems = cleanedResponse.Envelope.Body.ZfmSdCreditDebitMemoResponse.EtCredit.item || [];

        // Ensure memoItems is an array, even if there's only one item
        const finalMemoData = Array.isArray(memoItems) ? memoItems : [memoItems];

        res.json(finalMemoData);

    } catch (error) {
        console.error('Error fetching credit/debit memo data from SAP:', error.message);
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            console.error('Error Response Data:', error.response.data);
            console.error('Error Response Status:', error.response.status);
            console.error('Error Response Headers:', error.response.headers);
            res.status(error.response.status).json({
                message: 'Failed to connect to SAP or SAP returned an error.',
                details: error.response.data
            });
        } else if (error.request) {
            // The request was made but no response was received
            console.error('Error Request:', error.request);
            res.status(500).json({ message: 'No response received from SAP API.' });
        } else {
            // Something happened in setting up the request that triggered an Error
            console.error('Error Message:', error.message);
            res.status(500).json({ message: 'Internal server error while processing request.' });
        }
    }
};