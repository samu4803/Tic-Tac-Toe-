const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');



const app = express();
const port = 3000;

app.use(cors({
    origin:"*"
}));
mongoose.connect('mongodb://localhost:27017/angular', { useNewUrlParser: true, useUnifiedTopology: true });
const ItemSchema = new mongoose.Schema({
  name: String,
  score:String
});
const Item = mongoose.model('game', ItemSchema);

app.use(express.json()); 
app.get('', async (req, res) => {
  try {
    const whoWon=req.originalUrl.replaceAll("/?won=","")
    const items=await Item.find()
    let lastOne=items[items.length-1]
    let id=parseInt(lastOne.name.replaceAll("Player",""))
    const newPLayer=new Item({
      name:"Player"+String(id+1),
      score:"0"
    })
   await newPLayer.save()
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});