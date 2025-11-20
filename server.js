
import express from "express";
import fs from "node:fs";
import path from "node:path";
import cors from "cors";

let app = express();
app.use(cors({
    origin: ["http://127.0.0.1:5500"],
    methods: "GET,POST,PUT,DELETE",
    credentials: true,
}));

app.get("/api/users", (req, res)=>{
    let data = fs.readFileSync(path.resolve("./model/data.json"), (err)=>{
        if(err)
        res.json({error: "Data not read"});
    });
    data = JSON.parse(data.toString("utf8"));
    let noPasswordData = data.map((ele)=>{
        delete ele.password;
        return ele;
    })
    res.status(200).json(noPasswordData);
});

app.get("/api/users/:userId", (req, res)=>{
    let id = req.params.userId;
    if(id){
        let data = fs.readFileSync(path.resolve("./model/data.json"),(err)=>{});
        data = JSON.parse(data.toString("utf8"));
        if(id <= data.length && id > 0){
            res.status(200).json(data[id - 1]);
        }
        else{
            res.status(404).json({error: "no such user"});
        }
    }
})

app.use(express.json());
app.post("/api/users", (req, res)=>{
    let {name, password, city, phone} = req.body;
    if(name && password && city && phone){
        let data = fs.readFileSync(path.resolve("./model/data.json"));
        data = JSON.parse(data.toString("utf8"));
        let filteredData = data.filter((ele, index)=>{
            if(ele.name === name){
                return true;
            }
        });
        if(filteredData.length === 0){
            data.push({id : (data.length + 1),name, password, city, phone});
            fs.writeFileSync(path.resolve("./model/data.json"), JSON.stringify(data), (err)=>{});
            res.status(201).json(data[data.length - 1]);
        }
        else{
            res.status(401).json({error: "Data Already Exists"});
        }
    }
    else{
        res.status(401).json({error: "Data Invalid"})
    }
});

app.put("/api/users/:userId", (req, res)=>{
    let id = req.params.userId;
    let {name, password, phone, city} = req.body;
    if(id){
        let data = fs.readFileSync(path.resolve("./model/data.json"), (err)=>{});
        data = JSON.parse(data.toString("utf8"));
        if(id <= data.length && id > 0){
            data[id - 1] = {
                id,
                name : name || data[id -1].name,
                password : password || data[id -1].password,
                city : city || data[id -1].city,
                phone : phone || data[id -1].phone,
            }
            fs.writeFileSync(path.resolve("./model/data.json"), JSON.stringify(data), (err)=>{});
            res.status(200).json(data[id - 1]);
        }
        else{
            res.status(404).json({error: "no such user"});
        }
    }
})

app.delete("/api/users/:userId", (req, res)=>{
    let id = req.params.userId;
    if(id){
        let data = fs.readFileSync(path.resolve("./model/data.json"), (err)=>{});
        data = JSON.parse(data.toString("utf8"));
        if(id <= data.length && id > 0){
            let newData = data.filter((ele, index)=>{
                if(index === (id - 1)){
                    return false;
                }
                return true;
            });
            fs.writeFileSync(path.resolve("./model/data.json"), JSON.stringify(newData), (err)=>{});
            res.status(200).json({});
        }
        else{
            res.status(404).json({error: "no such user"});
        }
    }
})

app.listen(8000, ()=>{console.log("Server on...")});