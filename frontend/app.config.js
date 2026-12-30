const appJson = require("./app.json");

module.exports = () => {
  const apiUrl =
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.HAPPY365_API_URL ||
    appJson.expo.extra?.apiUrl ||
    "http://localhost:8787";

  return {
    ...appJson,
    expo: {
      ...appJson.expo,
      extra: {
        ...appJson.expo.extra,
        apiUrl,
      },
    },
  };
};
