const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 5000;



app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.dqhfr.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

console.log(uri);
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();

        const coffeeStore = client.db("coffeeDB");
        const coffeeStoreCollection = coffeeStore.collection("allCoffee");

        const userCollections = client.db('coffeeDB').collection('assUser')

        app.get('/coffees', async (req, res) => {
            const cursor = coffeeStoreCollection.find();
            const result = await cursor.toArray();
            res.send(result)
        })

        app.get('/coffees/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const user = await coffeeStoreCollection.findOne(query);
            res.send(user);
        })

        app.post('/coffees', async (req, res) => {
            const newCoffee = req.body;
            const result = await coffeeStoreCollection.insertOne(newCoffee);
            res.send(result);

        })

        app.put('/coffees/:id', async (req, res) => {
            const id = req.params.id;
            const coffee = req.body;
            const query = { _id: new ObjectId(id) };
            const option = { upsert: true };
            const updatedCoffee = {
                $set: {
                    // name, chef, supplier, taste, category, details, photo
                    name: coffee.name,
                    chef: coffee.chef,
                    supplier: coffee.supplier,
                    taste: coffee.taste,
                    category: coffee.category,
                    details: coffee.details,
                    photo: coffee.photo
                }
            }

            const result = await coffeeStoreCollection.updateOne(query, updatedCoffee, option);
            res.send(result);
        })

        app.delete('/coffees/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await coffeeStoreCollection.deleteOne(query);
            res.send(result);
        })

        // Users related api

        app.get('/users', async (req, res) => {
            const cursor = userCollections.find();
            const result = await cursor.toArray();
            res.send(result);
        })

        app.post('/users', async (req, res) => {
            const newUser = req.body;
            const result = await userCollections.insertOne(newUser);
            res.send(result);
        })

        app.patch('/users', async (req, res) => {
            const email = req.body.email;
            const filter = { email };
            const updateDoc = {
                $set: {
                    lastSignInTime: req.body?.lastSignInTime,
                }
            }
            const result = await userCollections.updateOne(filter, updateDoc);
            res.send(result);
        })



        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('SIMPLE CRUD IS RUNNING.')
})

app.listen(port, () => {
    console.log(`simple crud is running on ${port}`);
})