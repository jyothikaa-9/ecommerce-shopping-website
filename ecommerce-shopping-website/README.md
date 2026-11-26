# ShopEase – E-Commerce Shopping Website

A beginner-friendly full-stack shopping website built with HTML, CSS, JavaScript, Node.js and Express.

## Features
- Product listing from a Node.js API
- Search products by name
- Filter by category
- Add and remove products from cart
- Increase and decrease quantities
- Cart saved in browser Local Storage
- Automatic subtotal and 5% tax calculation
- Generate and print a shopping bill

## Requirements
- Node.js (LTS version)
- A web browser
- Internet connection for the optional Google Fonts stylesheet

## Run the project
1. Extract the ZIP file.
2. Open the extracted `ecommerce-shopping-website` folder in VS Code.
3. Open the terminal in that folder.
4. Run:

   ```bash
   npm install
   npm start
   ```

5. Open `http://localhost:3000` in your browser.

## GitHub upload
Create a new empty repository on GitHub. In the project terminal, run:

```bash
git init
git add .
git commit -m "Initial e-commerce shopping website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ecommerce-shopping-website.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

## Project structure
```text
ecommerce-shopping-website/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── package.json
├── server.js
└── README.md
```

Note: This is a student demonstration project. It does not process real payments or store orders in a database.
