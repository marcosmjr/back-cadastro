import express from 'express';
import cors from 'cors';
import { conectarBanco } from './config/mongo-config.js'
import bcrypt from 'bcrypt';


const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

const collection = await conectarBanco();

app.post('/api/v1/cadastro', async (req, res) => {
    try {
        const {
            nome,
            dataNascimento,
            endereco,
            cpf,
            email,
            senha
        } = req.body;

        const hash = await bcrypt.hash(`${senha}`, 10);

        const validaUsuario = await collection.findOne({ $and: [{ email: email }, { senha: senha }] });

        if (validaUsuario === null) {
            const response = await collection.insertOne({
                nome,
                dataNascimento,
                endereco,
                cpf,
                email,
                senha,
                hash,
                criadoEm: new Date()
            });
        } else {
            return res.status(409).json({ mensagem: "O cadastro já existe" });

        }

        return res.status(201).json({ mensagem: "Cadastro realizado com sucesso" });

    } catch (error) {
        return res.status(500).json({ mensagem: "Erro no servidor", erro: error });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor de Cadastro ativo na porta ${PORT}`);
});