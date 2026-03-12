require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

/* ---------------- MongoDB Connection ---------------- */

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log("DB Error:", err));


/* ---------------- Book Schema ---------------- */

const bookSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true
  },

  author: {
    type: String,
    required: true
  },

  isbn: {
    type: String,
    required: true,
    unique: true
  },

  genre: {
    type: String,
    required: true
  },

  publisher: {
    type: String,
    required: true
  },

  publicationYear: {
    type: Number
  },

  totalCopies: {
    type: Number,
    required: true,
    min: 1
  },

  availableCopies: {
    type: Number
  },

  shelfLocation: {
    type: String
  },

  bookType: {
    type: String,
    enum: ["Reference","Circulating"]
  },

  status: {
    type: String,
    enum: ["Available","Checked Out"],
    default: "Available"
  }

},{timestamps:true});

const Book = mongoose.model("Book", bookSchema);


/* ---------------- POST /books ---------------- */
/* Add new book */

app.post("/books", async (req,res)=>{
  try{

    const book = await Book.create(req.body);

    res.status(201).json(book);

  }catch(error){

    res.status(400).json({message:error.message});

  }
});


/* ---------------- GET /books ---------------- */
/* Get all books */

app.get("/books", async (req,res)=>{
  try{

    const books = await Book.find();

    res.status(200).json(books);

  }catch(error){

    res.status(500).json({message:error.message});

  }
});


/* ---------------- GET /books/search ---------------- */
/* Search book by title OR author */

app.get("/books/search", async (req,res)=>{
  try{

    const {title, author} = req.query;

    let query = {};

    if(title){
      query.title = {$regex:title,$options:"i"};
    }

    if(author){
      query.author = {$regex:author,$options:"i"};
    }

    const books = await Book.find(query);

    res.status(200).json(books);

  }catch(error){

    res.status(500).json({message:error.message});

  }
});


/* ---------------- GET /books/:id ---------------- */
/* Get book by ID */

app.get("/books/:id", async (req,res)=>{
  try{

    const book = await Book.findById(req.params.id);

    if(!book){
      return res.status(404).json({message:"Book not found"});
    }

    res.status(200).json(book);

  }catch(error){

    res.status(500).json({message:error.message});

  }
});


/* ---------------- PUT /books/:id ---------------- */
/* Update book */

app.put("/books/:id", async (req,res)=>{
  try{

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new:true,runValidators:true}
    );

    if(!book){
      return res.status(404).json({message:"Book not found"});
    }

    res.status(200).json(book);

  }catch(error){

    res.status(400).json({message:error.message});

  }
});


/* ---------------- DELETE /books/:id ---------------- */
/* Delete book */

app.delete("/books/:id", async (req,res)=>{
  try{

    const book = await Book.findByIdAndDelete(req.params.id);

    if(!book){
      return res.status(404).json({message:"Book not found"});
    }

    res.status(200).json({message:"Book deleted successfully"});

  }catch(error){

    res.status(500).json({message:error.message});

  }
});


/* ---------------- Error Middleware ---------------- */

app.use((err,req,res,next)=>{
  console.error(err);
  res.status(500).json({message:"Server Error"});
});


/* ---------------- Server ---------------- */

const PORT = process.env.PORT || 5000;

app.listen(PORT, ()=>{
  console.log(`Server running on port ${PORT}`);
});