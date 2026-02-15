from flask import Flask, render_template, request, redirect

app = Flask(__name__)
queues = {
    "General": [],
    "Cardiology": [],
    "Orthopedic": [],
    "Neurology": [],
    "Dermatology": [],
    "Pediatrics": [],
    "ENT": [],
    "Gynecology": [],
    "Oncology": [],
    "Urology": [],
    "Psychiatry": [],
    "Ophthalmology": [],
    "Radiology": []
}
token_counters = {
    "General": 1,
    "Cardiology": 1,
    "Orthopedic": 1,
    "Neurology": 1,
    "Dermatology": 1,
    "Pediatrics": 1,
    "ENT": 1,
    "Gynecology": 1,
    "Oncology": 1,
    "Urology": 1,
    "Psychiatry": 1,
    "Ophthalmology": 1,
    "Radiology": 1
}


@app.route('/')
def home():
    return render_template("index.html", queues=queues)


@app.route('/add', methods=['POST'])
def add_patient():
    
    

    name = request.form['name']
    age = request.form['age']
    department = request.form['department']

    patient = {
        "token": f"T{token_counter:001}",
        "name": name,
        "age": age,
        
    }

    queues[department].append(patient)
    token_counter += 1

    return redirect('/')


@app.route('/next')
def call_next():
    if queues:
        queues.pop(0)

    return redirect('/')


if __name__ == "__main__":
    app.run(debug=True)