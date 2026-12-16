export default {
  base: "/weather-forecast/",
  server: {
    proxy: {
      "^/weather-forecast/api/": {
        target: "http://127.0.0.1:3000",
        rewrite: (path) => path.slice("/weather-forecast".length),
      },
    },
  },
};
