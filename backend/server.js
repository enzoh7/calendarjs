const express = require ('express');
const mongoose = require ('mongoose');
const cors = require ('cors');
require('dotenv').config();

const app = express();

//Middleware pour lire Json et autoriser le Frontend
app.use(express.json());
app.use(cors());

//Récuperation URL
const uri = process.env.MONGO_URI;

//Connexion BDD Atlas
mongoose.connect(uri)
.then(() => console.log('✅ Félicitations : Connexion à MongoDB Atlas réussie !'))
.catch(err => console.error('❌ Oups : Erreur de connexion à MongoDB Atlas :', err));

app.get('/', (req, res) => {
    res.send('Bienvenue sur le backend de Calendar.js !');
});

const PORT = process.env.PORT || 5000;
const entrepriseRoutes = require('./routes/entrepriseRoutes');

// On dit à l'application d'utiliser ces routes avec le préfixe /api/entreprises
app.use('/api/entreprises', entrepriseRoutes);
app.listen(PORT, () => {
    console.log(`🚀 Le serveur est en cours d'exécution sur le port ${PORT}`);
});