1. check if node and npm is installed: npm -v node -v
2. initialize npm: initialize init -y
3. install express: npm install express
4. install nodemon: npm install -D nodemon
5. add scripts to package.json:

```
"scripts": {
     "start": "node server.js",
     "dev": "nodemon server.js"
}

```

6. npm run dev
