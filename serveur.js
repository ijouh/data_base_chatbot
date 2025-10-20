import express from "express";
import multer from "multer";
import fetch from "node-fetch";
import FormData from "form-data";
import cors from "cors";

const app = express();
const upload = multer();

app.use(cors());

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).send("Aucun fichier envoyé.");

    const formData = new FormData();
    formData.append("file", file.buffer, file.originalname);

    const response = await fetch("https://moussaijouh.app.n8n.cloud/webhook/upload", {
      method: "POST",
      body: formData,
    });

    // Vérifier si la réponse est JSON
    const contentType = response.headers.get("content-type");

    if (!response.ok) {
      const text = await response.text();
      console.error("Erreur n8n :", text);
      return res.status(response.status).send("Erreur serveur proxy : " + text);
    }

    if (contentType && contentType.includes("application/json")) {
      const result = await response.json();
      return res.json(result);
    } else {
      const text = await response.text();
      return res.send(text); // renvoyer le texte brut
    }

  } catch (error) {
    console.error(error);
    res.status(500).send("Erreur serveur proxy : " + error.message);
  }
});

app.listen(3000, () => console.log("Proxy serveur en ligne sur http://localhost:3000"));
