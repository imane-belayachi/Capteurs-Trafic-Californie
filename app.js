const fs = require("fs");
const { parse } = require("csv-parse");
const { MongoClient } = require("mongodb");
const express = require("express");

const MONGO_URI = "mongodb://mongo-stgcn:27017/";
const app = express();

async function lireCSV() {
  return new Promise((resolve, reject) => {
    const capteurs = [];
    fs.createReadStream("/app/PeMSD7_M_Station_Info.csv")
      .pipe(parse({ columns: true, trim: true }))
      .on("data", (ligne) => {
        const lat = parseFloat(ligne.Latitude);
        const lng = parseFloat(ligne.Longitude);
        if (!isNaN(lat) && !isNaN(lng)) {
          capteurs.push({
            index: parseInt(ligne[""]),
            id: ligne.ID,
            fwy: ligne.Fwy,
            direction: ligne.Dir,
            district: ligne.District,
            latitude: lat,
            longitude: lng,
          });
        }
      })
      .on("end", () => {
        console.log(`CSV lu : ${capteurs.length} capteurs`);
        resolve(capteurs);
      })
      .on("error", reject);
  });
}

async function sauvegarderMongo(capteurs) {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const collection = client.db("stgcn_db").collection("capteurs");
  await collection.deleteMany({});
  await collection.insertMany(capteurs);
  console.log(`${capteurs.length} capteurs sauvegardés dans MongoDB`);
  await client.close();
}

async function recupererMongo() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const capteurs = await client
    .db("stgcn_db")
    .collection("capteurs")
    .find({})
    .toArray();
  await client.close();
  return capteurs;
}

app.get("/", async (req, res) => {
  const capteurs = await recupererMongo();

  const marqueurs = capteurs.map(c => `
    L.circleMarker([${c.latitude}, ${c.longitude}], {
      radius: 6,
      fillColor: "#e94560",
      color: "#fff",
      weight: 1,
      fillOpacity: 0.9
    }).addTo(map)
    .bindPopup(
      "<b>Capteur #" + ${c.index} + "</b><br>" +
      "ID : ${c.id}<br>" +
      "Autoroute : ${c.fwy}<br>" +
      "Direction : ${c.direction}<br>" +
      "District : ${c.district}"
    );
  `).join("\n");

  res.send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>Capteurs Trafic Californie</title>
      <link rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', sans-serif; background: #0f0f0f; }
        #header {
          position: absolute;
          top: 15px; left: 50%;
          transform: translateX(-50%);
          background: rgba(15,15,15,0.9);
          color: white;
          padding: 12px 30px;
          border-radius: 4px;
          z-index: 1000;
          text-align: center;
          border: 1px solid #333;
        }
        #header h1 {
          font-size: 1rem;
          letter-spacing: 3px;
          text-transform: uppercase;
          color: #e94560;
        }
        #header p {
          font-size: 0.75rem;
          color: #555;
          margin-top: 4px;
          letter-spacing: 1px;
        }
        #map { height: 100vh; width: 100%; }
      </style>
    </head>
    <body>
      <div id="header">
        <h1>Capteurs Trafic — Californie</h1>
        <p>${capteurs.length} stations — PeMSD7 Dataset — MongoDB</p>
      </div>
      <div id="map"></div>
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <script>
        const map = L.map('map').setView([34.05, -118.25], 10);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png')
          .addTo(map);
        ${marqueurs}
      </script>
    </body>
    </html>
  `);
});

async function main() {
  console.log("=".repeat(50));
  console.log("   PROJET STGCN — Capteurs Trafic Californie");
  console.log("=".repeat(50));
  const capteurs = await lireCSV();
  await sauvegarderMongo(capteurs);
  app.listen(3000, () => {
    console.log("Serveur sur http://localhost:3000");
  });
}

main().catch(err => console.error("Erreur :", err.message));