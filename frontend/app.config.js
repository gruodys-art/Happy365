const appJson = require("./app.json");

module.exports = () => {
  const apiUrl =
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.HAPPY365_API_URL ||
    appJson.expo.extra?.apiUrl ||
    "http://localhost:8787";
  const googleClientId =
    process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
    appJson.expo.extra?.googleClientId ||
    "";
  const e2e = process.env.EXPO_PUBLIC_HAPPY365_E2E === "1";

  return {
    ...appJson,
    expo: {
      ...appJson.expo,
      extra: {
        ...appJson.expo.extra,
        apiUrl,
        googleClientId,
        e2e,
      },
    },
  };
};
