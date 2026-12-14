<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>ConvertX | Calculators</title>

    <link rel="stylesheet" href="css/style.css">
    <link rel="manifest" href="manifest.webmanifest">
    <meta name="theme-color" content="#4f46e5">
    <link rel="icon" href="icons/icon-192.png">
    <link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="ConvertX">
</head>

<body>

<!-- ================= NAVBAR ================= -->

<nav class="navbar">

    <div class="logo">
        Convert<span>X</span>
    </div>

    <div class="nav-links">
        <a href="index.php">Home</a>
        <a href="converter.php">Converter</a>
        <a href="calculators.php" class="active">Calculators</a>
        <a href="history.php">History</a>
        <a href="favorites.php">Favorites</a>
        <a href="about.php">About</a>
    </div>

</nav>


<!-- ================= MAIN ================= -->

<main class="converter-container">

    <div class="section-title">

        <div class="badge">
            🧮 Everyday Calculators
        </div>

        <h2>
            Quick calculators
        </h2>

        <p>
            Loan EMI, BMI, exact age and discounts. Results update as you type.
        </p>

    </div>


    <div class="converter-card">

        <div class="calc-tabs" role="tablist">
            <button type="button" class="tab active" data-tab="emi" role="tab">💳 EMI</button>
            <button type="button" class="tab" data-tab="bmi" role="tab">⚖️ BMI</button>
            <button type="button" class="tab" data-tab="age" role="tab">🎂 Age</button>
            <button type="button" class="tab" data-tab="discount" role="tab">🏷️ Discount</button>
        </div>


        <!-- ================= EMI ================= -->

        <section class="calc-panel" id="panel-emi">

            <div class="form-grid">

                <div class="form-group">
                    <label for="emiAmount">Loan amount</label>
                    <input type="number" id="emiAmount" value="500000" min="0" step="any" inputmode="decimal">
                </div>

                <div class="form-group">
                    <label for="emiCurrency">Currency symbol</label>
                    <select id="emiCurrency">
                        <option value="₹">₹ Rupee</option>
                        <option value="$">$ Dollar</option>
                        <option value="€">€ Euro</option>
                        <option value="£">£ Pound</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="emiRate">Interest rate (% per year)</label>
                    <input type="number" id="emiRate" value="8.5" min="0" step="0.01" inputmode="decimal">
                </div>

                <div class="form-group">
                    <label for="emiTenure">Loan period</label>
                    <div class="inline-pair">
                        <input type="number" id="emiTenure" value="5" min="1" step="1" inputmode="numeric">
                        <select id="emiTenureUnit">
                            <option value="years">Years</option>
                            <option value="months">Months</option>
                        </select>
                    </div>
                </div>

            </div>

            <div class="calc-stats">
                <div class="calc-stat calc-stat-main">
                    <span>Monthly EMI</span>
                    <strong id="emiMonthly">-</strong>
                </div>
                <div class="calc-stat">
                    <span>Total interest</span>
                    <strong id="emiInterest">-</strong>
                </div>
                <div class="calc-stat">
                    <span>Total payment</span>
                    <strong id="emiTotal">-</strong>
                </div>
            </div>

            <div class="split-bar" aria-hidden="true"><div id="emiBar"></div></div>
            <p class="note" id="emiBarText"></p>

            <details class="schedule">
                <summary>Year-by-year schedule</summary>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Year</th>
                                <th>Principal paid</th>
                                <th>Interest paid</th>
                                <th>Balance left</th>
                            </tr>
                        </thead>
                        <tbody id="emiSchedule"></tbody>
                    </table>
                </div>
            </details>

        </section>


        <!-- ================= BMI ================= -->

        <section class="calc-panel" id="panel-bmi" hidden>

            <div class="form-group">
                <label for="bmiUnit">Units</label>
                <select id="bmiUnit">
                    <option value="metric">Metric (cm, kg)</option>
                    <option value="imperial">Imperial (ft/in, lb)</option>
                </select>
            </div>

            <div class="form-grid" id="bmiMetric">
                <div class="form-group">
                    <label for="bmiCm">Height (cm)</label>
                    <input type="number" id="bmiCm" value="170" min="0" step="any" inputmode="decimal">
                </div>
                <div class="form-group">
                    <label for="bmiKg">Weight (kg)</label>
                    <input type="number" id="bmiKg" value="65" min="0" step="any" inputmode="decimal">
                </div>
            </div>

            <div class="form-grid" id="bmiImperial" hidden>
                <div class="form-group">
                    <label>Height (ft / in)</label>
                    <div class="inline-pair">
                        <input type="number" id="bmiFt" value="5" min="0" step="1" inputmode="numeric" aria-label="Feet">
                        <input type="number" id="bmiIn" value="7" min="0" step="any" inputmode="decimal" aria-label="Inches">
                    </div>
                </div>
                <div class="form-group">
                    <label for="bmiLb">Weight (lb)</label>
                    <input type="number" id="bmiLb" value="143" min="0" step="any" inputmode="decimal">
                </div>
            </div>

            <div class="calc-stats">
                <div class="calc-stat calc-stat-main">
                    <span>Your BMI</span>
                    <strong id="bmiValue">-</strong>
                </div>
                <div class="calc-stat">
                    <span>Category</span>
                    <strong id="bmiCategory">-</strong>
                </div>
                <div class="calc-stat">
                    <span>Healthy weight range</span>
                    <strong id="bmiRange">-</strong>
                </div>
            </div>

            <div class="bmi-scale" aria-hidden="true">
                <div class="bmi-marker" id="bmiMarker"></div>
            </div>
            <div class="bmi-labels" aria-hidden="true">
                <span>Under</span><span>Normal</span><span>Over</span><span>Obese</span>
            </div>
            <p class="note">BMI is a general screening number, not a diagnosis. It does not account for muscle, age or body type. Ask a doctor about your health.</p>

        </section>


        <!-- ================= AGE ================= -->

        <section class="calc-panel" id="panel-age" hidden>

            <div class="form-grid">
                <div class="form-group">
                    <label for="ageDob">Date of birth</label>
                    <input type="date" id="ageDob">
                </div>
                <div class="form-group">
                    <label for="ageOn">Age as on</label>
                    <input type="date" id="ageOn">
                </div>
            </div>

            <div class="calc-stats">
                <div class="calc-stat calc-stat-main">
                    <span>Exact age</span>
                    <strong id="ageYMD">-</strong>
                </div>
                <div class="calc-stat">
                    <span>Total days lived</span>
                    <strong id="ageDays">-</strong>
                </div>
                <div class="calc-stat">
                    <span>Next birthday</span>
                    <strong id="ageNext">-</strong>
                </div>
                <div class="calc-stat">
                    <span>Born on a</span>
                    <strong id="ageWeekday">-</strong>
                </div>
            </div>

        </section>


        <!-- ================= DISCOUNT ================= -->

        <section class="calc-panel" id="panel-discount" hidden>

            <div class="form-grid">
                <div class="form-group">
                    <label for="discMode">What do you want to find?</label>
                    <select id="discMode">
                        <option value="price">Sale price from a discount %</option>
                        <option value="percent">Discount % from two prices</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="discCurrency">Currency symbol</label>
                    <select id="discCurrency">
                        <option value="₹">₹ Rupee</option>
                        <option value="$">$ Dollar</option>
                        <option value="€">€ Euro</option>
                        <option value="£">£ Pound</option>
                    </select>
                </div>
            </div>

            <div id="discPriceMode">
                <div class="form-grid">
                    <div class="form-group">
                        <label for="discPrice">Original price</label>
                        <input type="number" id="discPrice" value="2000" min="0" step="any" inputmode="decimal">
                    </div>
                    <div class="form-group">
                        <label for="discPercent">Discount (%)</label>
                        <input type="number" id="discPercent" value="25" min="0" max="100" step="any" inputmode="decimal">
                    </div>
                    <div class="form-group">
                        <label for="discTax">Tax / GST (%), optional</label>
                        <input type="number" id="discTax" value="0" min="0" step="any" inputmode="decimal">
                    </div>
                </div>

                <div class="calc-stats">
                    <div class="calc-stat calc-stat-main">
                        <span>You pay</span>
                        <strong id="discFinal">-</strong>
                    </div>
                    <div class="calc-stat">
                        <span>You save</span>
                        <strong id="discSave">-</strong>
                    </div>
                    <div class="calc-stat">
                        <span>Tax added</span>
                        <strong id="discTaxAmt">-</strong>
                    </div>
                </div>
            </div>

            <div id="discPercentMode" hidden>
                <div class="form-grid">
                    <div class="form-group">
                        <label for="discOrig">Original price</label>
                        <input type="number" id="discOrig" value="2000" min="0" step="any" inputmode="decimal">
                    </div>
                    <div class="form-group">
                        <label for="discSale">Sale price</label>
                        <input type="number" id="discSale" value="1500" min="0" step="any" inputmode="decimal">
                    </div>
                </div>

                <div class="calc-stats">
                    <div class="calc-stat calc-stat-main">
                        <span>Discount</span>
                        <strong id="discPct">-</strong>
                    </div>
                    <div class="calc-stat">
                        <span>You save</span>
                        <strong id="discSave2">-</strong>
                    </div>
                </div>
            </div>

        </section>

    </div>

</main>


<!-- ================= FOOTER ================= -->

<footer class="footer">

    <p>
        © 2026 ConvertX — Smart Unit & Currency Converter
    </p>

</footer>


<script src="js/theme.js"></script>
<script src="js/calculators.js"></script>
<script src="js/i18n.js"></script>
<script src="js/motion.js"></script>
<script src="js/pwa.js"></script>
</body>

</html>
