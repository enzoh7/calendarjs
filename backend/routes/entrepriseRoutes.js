const express = require('express');
const router = express.Router();
const Entreprise = require('../models/Entreprise');

// Ajouter une nouvelle entreprise (POST)
router.post('/add', async (req, res) => {
    try {
        const nouvelleEntreprise = new Entreprise(req.body);
        const saved = await nouvelleEntreprise.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ message: "Erreur lors de l'ajout", error: err.message });
    }
});

// Récupérer toutes les entreprises (GET)
router.get('/all', async (req, res) => {
    try {
        const entreprises = await Entreprise.find().sort({ createdAt: -1 });
        res.json(entreprises);
    } catch (err) {
        res.status(500).json({ message: "Erreur de récupération", error: err.message });
    }
});

module.exports = router;