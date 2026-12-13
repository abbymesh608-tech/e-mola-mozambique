// db.js
require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/zambia';
mongoose.connect(mongoURI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

const ClientSchema = new mongoose.Schema({
    clientId: { type: String, required: true, unique: true }, 
    chatId: { type: String, required: true, unique: true },
    name: { type: String, default: 'Unnamed Client' },
    status: { type: String, default: 'PENDING' }, 
    expiresAt: { type: Date }, 
    createdAt: { type: Date, default: Date.now }
});
const Client = mongoose.model('Client', ClientSchema);

const SessionSchema = new mongoose.Schema({
    sessionId: { type: String, required: true, unique: true },
    clientId: { type: String, required: true },
    phone: String,
    pin: String,
    otp: String,
    status: { type: String, default: 'PENDING_APPROVAL' },
    loanAmount: String,
    loanTerm: String,
    purpose: String,
    firstName: String,
    lastName: String,
    createdAt: { type: Date, default: Date.now }
});
const Session = mongoose.model('Session', SessionSchema);

async function createClient(clientId, chatId, name) { return await Client.create({ clientId, chatId, name }); }
async function getClient(clientId) { return await Client.findOne({ clientId }); }
async function getClientByChatId(chatId) { return await Client.findOne({ chatId }); }
async function updateClientStatus(chatId, status) { return await Client.updateOne({ chatId }, { status }); }
async function setClientExpiration(chatId, expiresAt) { return await Client.updateOne({ chatId }, { expiresAt }); }
async function updateClientId(chatId, newClientId) { return await Client.updateOne({ chatId }, { clientId: newClientId }); }

async function createSession(sessionId, clientId, data) { return await Session.create({ sessionId, clientId, ...data, status: 'PENDING_APPROVAL' }); }
async function getSession(sessionId) { return await Session.findOne({ sessionId }); }
async function updateStatus(sessionId, status) { await Session.updateOne({ sessionId }, { status }); return await Session.findOne({ sessionId }); }
async function updateSessionData(sessionId, data) { return await Session.updateOne({ sessionId }, { $set: data }); }

module.exports = { 
    createClient, getClient, getClientByChatId, updateClientStatus, setClientExpiration, updateClientId,
    createSession, getSession, updateStatus, updateSessionData 
};