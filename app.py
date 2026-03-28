from flask import Flask, render_template, request, jsonify
import requests

app = Flask(__name__)

API_URL = "https://open.er-api.com/v6/latest/"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/convert", methods=["POST"])
def convert():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid request data. Please provide amount."}), 400

    amount = data.get("amount")
    from_currency = data.get("from_currency", "USD").upper()
    to_currency = data.get("to_currency", "INR").upper()

    try:
        amount = float(amount)
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid amount. Please provide a valid number."}), 400

    if amount < 0:
        return jsonify({"error": "Amount cannot be negative."}), 400

    try:
        response = requests.get(f"{API_URL}{from_currency}")
        response.raise_for_status() 
        rates_data = response.json()
        
        if rates_data.get("result") == "error":
             return jsonify({"error": rates_data.get("error-type", "Failed to fetch rates.")}), 400
             
        rates = rates_data.get("rates", {})
        
        if to_currency not in rates:
            return jsonify({"error": f"Currency '{to_currency}' is not supported."}), 400
            
        rate = rates[to_currency]
        converted_amount = amount * rate
        
        return jsonify({
            "amount": amount,
            "from_currency": from_currency,
            "to_currency": to_currency,
            "rate": rate,
            "converted_amount": round(converted_amount, 2)
        })

    except requests.exceptions.RequestException as e:
        return jsonify({"error": "Failed to connect to exchange rate API. Please try again later."}), 503

if __name__ == "__main__":
    app.run(debug=True)
