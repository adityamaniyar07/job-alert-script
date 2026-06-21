# Job Alert Script — Automated PM/BA Job Tracker

A Google Apps Script that monitors 50+ top product company career pages and emails you instantly when a new Product Manager or Business Analyst role is posted.

## What it does

- Visits each company's career page every hour automatically
- Scans for keywords like "product manager", "business analyst", "product owner"
- Logs matches to a Google Sheet to avoid duplicate alerts
- Emails you instantly when something new is found
- Processes companies in small batches to avoid timeout errors

## Companies tracked

Razorpay, PhonePe, CRED, Zomato, Swiggy, Zepto, Freshworks, Chargebee, Meesho, Nykaa, Myntra, Practo, Unacademy, MakeMyTrip, Rapido and 35+ more across fintech, SaaS, e-commerce, healthtech, edtech, and consumer tech.

## Setup (10 minutes)

1. Go to sheets.google.com and create a new blank Google Sheet
2. Click Extensions → Apps Script
3. Delete the default code and paste the contents of JobAlertScript.js
4. Update CONFIG at the top with your email address
5. Run setupTrigger() once — Google will ask for permissions, click Allow
6. Run testAlert() to confirm you receive a test email
7. Done — runs automatically every hour from here

## Customisation

To add more companies, add a new line inside the companies array in the CONFIG section:
{ name: "CompanyName", url: "https://company.com/careers" }

To add more keywords, add them to the keywords array in CONFIG.

To change how many companies are checked per hour, update batchSize in CONFIG. Default is 5.

## How it handles the 6-minute timeout limit

Google Apps Script times out after 6 minutes. This script processes companies in small batches per run and uses PropertiesService to remember where it left off — so all 50+ companies are checked across multiple runs without hitting the limit.

## Built by

Aditya Maniyar — Product Manager based in Mumbai
github.com/adityamaniyar07
aditya.maniyar07@gmail.com
