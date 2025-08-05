// C:\Users\Hp\Desktop\SECOND\Backend\controllers\invpdfController.js

const axios = require('axios');

const SAP_SOAP_INVOICE_PDF_RFC = process.env.SAP_SOAP_INVOICE_PDF_RFC || 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/rfc/sap/zfm_sd_invoice_pdf/000/zfm_sd_invoice_pdf/zfm_sd_invoice_pdf';
const SAP_USERNAME = process.env.SAP_USERNAME;
const SAP_PASSWORD = process.env.SAP_PASSWORD;

// THIS IS THE CRITICAL PART: Ensure getInvoicePdf is exported as a function
exports.getInvoicePdf = async (req, res) => {
    const { vbeln, kunnr } = req.query;

    if (!vbeln || !kunnr) {
        return res.status(400).send('Missing required parameters: vbeln and kunnr.');
    }

    const authHeader = `Basic ${Buffer.from(`${SAP_USERNAME}:${SAP_PASSWORD}`).toString('base64')}`;

    const soapBody = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:soap:functions:mc-style">
            <soapenv:Header/>
            <soapenv:Body>
                <urn:ZfmSdInvoicePdf>
                    <IvKunnr>${kunnr}</IvKunnr>
                    <IvVbeln>${vbeln}</IvVbeln>
                </urn:ZfmSdInvoicePdf>
            </soapenv:Body>
        </soapenv:Envelope>
    `;

    try {
        const response = await axios.post(SAP_SOAP_INVOICE_PDF_RFC, soapBody, {
            headers: {
                'Content-Type': 'text/xml;charset=UTF-8',
                'SOAPAction': 'urn:sap-com:document:sap:soap:functions:mc-style:ZFM_SD_INVOICE_PDF:ZfmSdInvoicePdfRequest',
                'Authorization': authHeader
            },
            timeout: 60000
        });

        const soapResponse = response.data;
        const pdfBase64Match = soapResponse.match(/<XPdf>([\s\S]*?)<\/XPdf>/i);

        if (pdfBase64Match && pdfBase64Match[1]) {
            const pdfBase64String = pdfBase64Match[1].trim();
            const pdfBuffer = Buffer.from(pdfBase64String, 'base64');

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `inline; filename=invoice_${vbeln}.pdf`);
            res.send(pdfBuffer);
        } else {
            console.error('PDF Base64 string not found in SAP response:', soapResponse);
            const sapErrorMessageMatch = soapResponse.match(/<faultstring>(.*?)<\/faultstring>/i);
            const errorMessage = sapErrorMessageMatch && sapErrorMessageMatch[1] ? `SAP Error: ${sapErrorMessageMatch[1]}` : 'Failed to extract PDF from SAP response.';
            res.status(500).send(errorMessage);
        }

    } catch (error) {
        console.error('Error calling SAP RFC:', error.message);
        if (error.response) {
            console.error('SAP Response Status:', error.response.status);
            console.error('SAP Response Data:', error.response.data);
            res.status(error.response.status).send(`SAP Service Error: ${error.response.statusText || error.message} - ${error.response.data}`);
        } else {
            res.status(500).send(`Server Error: ${error.message}`);
        }
    }
};