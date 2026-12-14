module.exports = {
  MAC_ADDRESS: process.env.TV_MAC || "14:c9:13:7b:b7:14",
  TV_IP: process.env.TV_IP || "192.168.18.19",
  // IDs de apps en webOS
  APPS: {
    disney: { id: "com.disney.disneyplus-prod", name: "Disney+" },
    netflix: { id: "netflix", name: "Netflix" },
    prime: { id: "amazon", name: "Prime Video" },
  },
};
