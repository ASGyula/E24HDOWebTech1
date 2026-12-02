const express = require('express');
const {MongoClient} = require('mongodb');

const app = express();
const port = 3000;
const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);

app.use(express.json());

async function startServer() {
    try{
        await client.connect();
        console.log('Csatlakozva a MongoDB-hez.');

        const db = client.db('vendeglatas');
        const restaurantsCollection = db.collection('ettermek');
        const chefsCollection = db.collection('szakacsok');

        app.get('/', (req, res) => {
            res.send('A szerver sikeresen elindult.');
        });

        app.get('/ettermek', async (req, res) => {
            try {
                const restaurants = await restaurantsCollection
                    .find({}, { projection: { _id: 0, nev: 1, csillag: 1 } })
                    .toArray();
                res.json(restaurants);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        app.get('/ettermek/min4', async (req, res) => {
            try {
                const restaurants = await restaurantsCollection
                    .find({ csillag: { $gte: 4 } })
                    .toArray();
                res.json(restaurants);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        app.get('/ettermek/budapest-vagy-5', async (req, res) => {
            try {
                const restaurants = await restaurantsCollection
                    .find({
                        $or: [
                            { varos: 'Budapest' },
                            { csillag: 5 }
                        ]
                    })
                    .toArray();
                res.json(restaurants);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        app.get('/ettermek/top3', async (req, res) => {
            try {
                const topRestaurants = await restaurantsCollection
                    .find()
                    .sort({ csillag: -1 })
                    .limit(3)
                    .toArray();
                res.json(topRestaurants);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        app.get('/szakacsok/25-40', async (req, res) => {
            try {
                const chefs = await chefsCollection
                    .find({ eletkor: { $gte: 25, $lte: 40 } })
                    .toArray();
                res.json(chefs);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        app.put('/ettermek/csillag', async (req, res) => {
            try {
                const restaurantName = req.body?.nev || 'Trofea';
                const updateResult = await restaurantsCollection.updateOne(
                    { nev: restaurantName },
                    { $set: { csillag: 5 } }
                );
                res.json(updateResult);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        app.put('/ettermek/specialitas', async (req, res) => {
            try {
                const restaurantName = req.body?.nev || 'Gundel';
                const newSpecialty = req.body?.specialitas || 'desszert';
                const updateResult = await restaurantsCollection.updateOne(
                    { nev: restaurantName },
                    { $push: { specialitasok: newSpecialty } }
                );
                res.json(updateResult);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        app.delete('/ettermek/alacsony', async (req, res) => {
            try {
                const deleteResult = await restaurantsCollection.deleteMany({ csillag: { $lt: 3 } });
                res.json(deleteResult);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        app.listen(port, () => {
            console.log(`Server started at: http://localhost:${port}`);
        });
    }catch(error){
        console.error('Database connection error:', error);
    }
}

startServer();