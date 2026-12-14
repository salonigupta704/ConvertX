<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>ConvertX | Converter</title>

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

        <a href="converter.php" class="active">
            Converter
        </a>
        <a href="calculators.php">Calculators</a>

        <a href="history.php">
            History
        </a>

        <a href="favorites.php">
            Favorites
        </a>

        <a href="about.php">
            About
        </a>

    </div>

</nav>


<!-- ================= MAIN ================= -->

<main class="converter-container">

    <div class="section-title">

        <div class="badge">
            ⚡ Smart Conversion Center
        </div>

        <h2>
            Convert with <span style="color:#6c63ff;">ConvertX</span>
        </h2>

        <p>
            Fast, accurate and easy-to-use unit and currency conversions.
        </p>

    </div>


    <!-- ================= CONVERTER CARD ================= -->

    <div class="converter-card">


        <!-- TABS -->

        <div class="converter-tabs">

            <button
                class="tab active"
                id="unitTab"
                onclick="showUnitConverter()">

                📏 Units

            </button>


            <button
                class="tab"
                id="currencyTab"
                onclick="showCurrencyConverter()">

                💰 Currency

            </button>

        </div>


        <!-- ================= UNIT CONVERTER ================= -->

        <div id="unitConverter">

            <div class="form-group">

                <label>
                    Select Category
                </label>

                <select id="category">

                    <option value="length">
                        Length
                    </option>

                    <option value="weight">
                        Weight
                    </option>

                    <option value="temperature">
                        Temperature
                    </option>

                    <option value="area">
                        Area
                    </option>

                    <option value="volume">
                        Volume
                    </option>

                    <option value="speed">
                        Speed
                    </option>

                    <option value="time">
                        Time
                    </option>

                    <option value="data">
                        Digital Data
                    </option>

                </select>

            </div>


            <div class="form-grid">


                <!-- FROM -->

                <div class="form-group">

                    <label>
                        From
                    </label>

                    <select id="fromUnit"></select>

                </div>


                <!-- TO -->

                <div class="form-group">

                    <label>
                        To
                    </label>

                    <select id="toUnit"></select>

                </div>

            </div>


            <!-- VALUE -->

            <div class="form-group">

                <label>
                    Enter Value
                </label>

                <input
                    type="number"
                    id="inputValue"
                    placeholder="Enter a value"
                    step="any">

            </div>


            <!-- OPTIONS -->

            <div class="form-grid">

                <div class="form-group">

                    <label>
                        Decimal Places
                    </label>

                    <select id="precision">

                        <option value="2">2</option>

                        <option value="4" selected>
                            4
                        </option>

                        <option value="6">
                            6
                        </option>

                        <option value="8">
                            8
                        </option>

                    </select>

                </div>


                <div class="form-group">

                    <label>
                        Quick Actions
                    </label>

                    <button
                        type="button"
                        class="btn btn-secondary"
                        onclick="swapUnits()"
                        style="width:100%; margin-left:0;">

                        ⇅ Swap Units

                    </button>

                </div>

            </div>


            <!-- CONVERT BUTTON -->

            <button
                class="btn btn-primary"
                onclick="convertUnit()"
                style="width:100%;">

                Convert Now →

            </button>


            <!-- RESULT -->

            <div
                class="result-box"
                id="unitResult"
                style="display:none;">

                <small>
                    Conversion Result
                </small>

                <h2 id="resultText">
                    0
                </h2>

                <div style="margin-top:20px;">

                    <button
                        class="btn btn-secondary"
                        onclick="copyResult()">

                        📋 Copy

                    </button>


                    <button
                        class="btn btn-secondary"
                        onclick="saveFavorite()">

                        ⭐ Favorite

                    </button>

                </div>

            </div>

        </div>


        <!-- ================= CURRENCY CONVERTER ================= -->

        <div
            id="currencyConverter"
            style="display:none;">


            <div class="form-grid">


                <div class="form-group">

                    <label>
                        From Currency
                    </label>

                    <select id="fromCurrency">

                        <option value="INR">
                            🇮🇳 INR — Indian Rupee
                        </option>

                        <option value="USD">
                            🇺🇸 USD — US Dollar
                        </option>

                        <option value="EUR">
                            🇪🇺 EUR — Euro
                        </option>

                        <option value="GBP">
                            🇬🇧 GBP — British Pound
                        </option>

                        <option value="JPY">
                            🇯🇵 JPY — Japanese Yen
                        </option>

                        <option value="AUD">
                            🇦🇺 AUD — Australian Dollar
                        </option>

                        <option value="CAD">
                            🇨🇦 CAD — Canadian Dollar
                        </option>

                    </select>

                </div>


                <div class="form-group">

                    <label>
                        To Currency
                    </label>

                    <select id="toCurrency">

                        <option value="USD">
                            🇺🇸 USD — US Dollar
                        </option>

                        <option value="INR">
                            🇮🇳 INR — Indian Rupee
                        </option>

                        <option value="EUR">
                            🇪🇺 EUR — Euro
                        </option>

                        <option value="GBP">
                            🇬🇧 GBP — British Pound
                        </option>

                        <option value="JPY">
                            🇯🇵 JPY — Japanese Yen
                        </option>

                        <option value="AUD">
                            🇦🇺 AUD — Australian Dollar
                        </option>

                        <option value="CAD">
                            🇨🇦 CAD — Canadian Dollar
                        </option>

                    </select>

                </div>

            </div>


            <div class="form-group">

                <label>
                    Amount
                </label>

                <input
                    type="number"
                    id="currencyAmount"
                    placeholder="Enter amount"
                    step="any">

            </div>


            <button
                class="btn btn-primary"
                onclick="convertCurrency()"
                style="width:100%;">

                Convert Currency →

            </button>


            <!-- CURRENCY RESULT -->

            <div
                class="result-box"
                id="currencyResult"
                style="display:none;">

                <small>
                    Currency Conversion
                </small>

                <h2 id="currencyResultText">
                    0
                </h2>

                <p
                    id="exchangeRateText"
                    style="margin-top:10px; color:#6b7280;">

                </p>


                <div style="margin-top:20px;">

                    <button
                        class="btn btn-secondary"
                        onclick="copyCurrencyResult()">

                        📋 Copy

                    </button>


                    <button
                        class="btn btn-secondary"
                        onclick="saveCurrencyFavorite()">

                        ⭐ Favorite

                    </button>

                </div>

            </div>

        </div>

    </div>

</main>


<!-- ================= FOOTER ================= -->

<footer class="footer">

    <p>
        © 2026 ConvertX — Smart Unit & Currency Converter
    </p>

</footer>


<script src="js/converter.js"></script>
<script src="js/theme.js"></script>

<script src="js/i18n.js"></script>
<script src="js/motion.js"></script>
<script src="js/pwa.js"></script>
<script src="js/voice.js"></script>
</body>

</html>