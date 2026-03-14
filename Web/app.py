import os
from flask import Flask, render_template

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/sabores')
def sabores():
    return render_template('sabores.html')

@app.route('/pagos')
def pagos():
    return render_template('pagos.html')

@app.route('/envios')
def envios():
    return render_template('envios.html')

@app.route('/nosotros')
def nosotros():
    return render_template('nosotros.html')

if __name__ == '__main__':
    # Usar puerto 5000 por defecto
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
