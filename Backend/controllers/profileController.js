const axios = require("axios");
const xml2js = require("xml2js");
require("dotenv").config(); // Make sure to load .env

exports.getCustomerProfile = async (req, res) => {
    try {
        const kunnr = req.params.kunnr;

        const soapEnvelope = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:soap:functions:mc-style">
            <soapenv:Header/>
            <soapenv:Body>
                <urn:ZfmSdCustomerProfile>
                    <IvKunnr>${kunnr}</IvKunnr>
                </urn:ZfmSdCustomerProfile>
            </soapenv:Body>
        </soapenv:Envelope>`;

        // Base64 encode username:password
        const token = Buffer.from(`${process.env.SAP_USERNAME}:${process.env.SAP_PASSWORD}`).toString("base64");

        const response = await axios.post(
            process.env.SAP_SOAP_PROFILE_URL,
            soapEnvelope,
            {
                headers: {
                    "Content-Type": "text/xml;charset=UTF-8",
                    "Authorization": `Basic ${token}`,
                    "SOAPAction": "urn:sap-com:document:sap:soap:functions:mc-style:ZfmSdCustomerProfile"
                }
            }
        );

        xml2js.parseString(response.data, { explicitArray: false }, (err, result) => {
            if (err) {
                return res.status(500).json({ error: "Failed to parse SOAP response" });
            }
            try {
                const item =
                    result["soap-env:Envelope"]["soap-env:Body"]["n0:ZfmSdCustomerProfileResponse"]["ItCusprof"]["item"];
                return res.json(item);
            } catch (parseError) {
                return res.status(500).json({ error: "Invalid SOAP structure", raw: result });
            }
        });

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};
