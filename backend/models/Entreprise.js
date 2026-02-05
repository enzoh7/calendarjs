const mongoose = require('mongoose');

const EntrepriseSchema = new mongoose.Schema({
  nom: { 
    type: String, 
    required: [true, "Le nom de l'entreprise est obligatoire"] 
  },
  interlocuteur: String,
  email: String,
  telephone: String,
  statut: { 
    type: String, 
    enum: ['À contacter', 'En attente', 'Relance à faire', 'Entretien', 'Refusé'], 
    default: 'À contacter' 
  },
  note: String,
  dateDernierAppel: { type: Date, default: Date.now },
  dateProchaineRelance: { type: Date } // C'est cette date que Socket.io surveillera !
}, { timestamps: true }); // Ajoute automatiquement createdAt et updatedAt

module.exports = mongoose.model('Entreprise', EntrepriseSchema);