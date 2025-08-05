// controllers/invController.js

const axios = require('axios');
const xml2js = require('xml2js');
require('dotenv').config(); // Load environment variables

// Retrieve SAP configuration from .env
const SAP_SOAP_INVOICE_DETAIL_URL = process.env.SAP_SOAP_INVOICE_DETAIL;
const SAP_USERNAME = process.env.SAP_USERNAME;
const SAP_PASSWORD = process.env.SAP_PASSWORD;

/**
 * Fetches invoice details for a given customer number from SAP using direct SOAP XML request.
 */
exports.getInvoiceDetails = async (req, res) => {
    const { kunnr } = req.body; // Assuming customer number is sent in the request body

    if (!kunnr) {
        return res.status(400).json({ message: 'Customer Number (kunnr) is required in the request body.' });
    }

    // Construct the SOAP request XML
    const soapRequest = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:soap:functions:mc-style">
            <soapenv:Header/>
            <soapenv:Body>
                <urn:ZfmSdInvoiceDetail>
                    <IvKunnr>${kunnr}</IvKunnr>
                </urn:ZfmSdInvoiceDetail>
            </soapenv:Body>
        </soapenv:Envelope>
    `;

    try {
        // Make the POST request to the SAP SOAP endpoint
        const response = await axios.post(SAP_SOAP_INVOICE_DETAIL_URL, soapRequest, {
            headers: {
                'Content-Type': 'text/xml;charset=UTF-8',
                // The SOAPAction header is crucial for SAP. It should be in the format:
                // "urn:sap-com:document:sap:soap:functions:mc-style:ServiceEndpointName:OperationNameRequest"
                // Based on your URL and RFC, ServiceEndpointName is ZWS_SD_INVOICE_DETAIL
                // and OperationName is ZfmSdInvoiceDetail
                'SOAPAction': 'urn:sap-com:document:sap:soap:functions:mc-style:ZWS_SD_INVOICE_DETAIL:ZfmSdInvoiceDetailRequest',
                'Authorization': 'Basic ' + Buffer.from(SAP_USERNAME + ':' + SAP_PASSWORD).toString('base64')
            }
        });

        // Initialize XML parser with options to handle namespaces and single items
        const parser = new xml2js.Parser({
            explicitArray: false, // Do not force elements into arrays if there's only one
            ignoreAttrs: true,    // Ignore XML attributes (like xmlns)
            tagNameProcessors: [xml2js.processors.stripPrefix] // Strip namespace prefixes (e.g., 'soap-env:', 'n0:')
        });

        // Parse the XML response data
        parser.parseString(response.data, (err, result) => {
            if (err) {
                console.error('Error parsing SOAP XML response:', err);
                return res.status(500).json({ message: 'Error parsing SAP response.' });
            }

            try {
                // Navigate the parsed object structure
                // Assuming prefixes like 'soap-env:' and 'n0:' are stripped by tagNameProcessors
                const responseBody = result.Envelope.Body;

                if (!responseBody) {
                    console.error('SOAP Response Body is missing:', result);
                    return res.status(500).json({ message: 'Invalid SOAP response: Body missing.' });
                }

                // Check for SOAP Faults first
                if (responseBody.Fault) {
                    const fault = responseBody.Fault;
                    const faultCode = fault.Code ? (fault.Code.Value || 'N/A') : 'N/A';
                    const faultReason = fault.Reason ? (fault.Reason.Text || 'N/A') : 'N/A';
                    console.error('SAP SOAP Fault:', fault);
                    return res.status(500).json({
                        message: `SAP Service Error: ${faultReason} (Code: ${faultCode})`,
                        sapFault: fault
                    });
                }

                const invoiceDetailResponse = responseBody.ZfmSdInvoiceDetailResponse;

                if (!invoiceDetailResponse) {
                    console.error('ZfmSdInvoiceDetailResponse is missing:', responseBody);
                    return res.status(500).json({ message: 'Invalid SAP response structure: ZfmSdInvoiceDetailResponse missing.' });
                }

                let invoiceItems = invoiceDetailResponse.EvInvoice ? invoiceDetailResponse.EvInvoice.item : null;

                // Normalize invoiceItems to always be an array
                if (!invoiceItems) {
                    invoiceItems = []; // No items found
                } else if (!Array.isArray(invoiceItems)) {
                    invoiceItems = [invoiceItems]; // Convert single item to an array
                }

                if (invoiceItems.length === 0) {
                    return res.status(404).json({ message: 'No invoice data found for this customer.' });
                }

                // Map SAP fields to desired JavaScript object keys
                const formattedInvoiceData = invoiceItems.map(item => ({
                    customerNumber: item.Kunag,
                    documentNumber: item.Vbeln,
                    materialDescription: item.Arktx,
                    postingDate: item.Prsdt,
                    salesOrderItem: item.Vgpos,
                    materialNumber: item.Matnr,
                    quantity: parseFloat(item.Fkimg),
                    unitOfMeasure: item.Meins,
                    netValue: parseFloat(item.Netwr),
                    taxAmount: parseFloat(item.Mwsbp),
                    discountAmount: parseFloat(item.Skfbp),
                    currency: item.Waerk
                }));

                res.status(200).json({ success: true, data: formattedInvoiceData });

            } catch (parseError) {
                console.error('Error extracting data from parsed SAP SOAP response:', parseError);
                res.status(500).json({ message: 'Error processing SAP response structure.', error: parseError.message });
            }
        });

    } catch (error) {
        console.error('Error connecting to SAP RFC (Invoice Detail):', error.message);
        // Provide more detailed error info if available from axios response
        const errorMessage = error.response ? `SAP responded with status ${error.response.status}: ${error.response.data}` : error.message;
        res.status(500).json({ message: 'Failed to connect to SAP RFC or retrieve data.', error: errorMessage });
    }
};