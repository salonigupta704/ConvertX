<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0">

    <title>ConvertX | History</title>

    <link
        rel="stylesheet"
        href="css/style.css">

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

        <a href="index.php">
            Home
        </a>

        <a href="converter.php">
            Converter
        </a>
        <a href="calculators.php">Calculators</a>

        <a href="history.php" class="active">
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


    <!-- HEADER -->

    <div class="section-title">

        <div class="badge">
            🕘 Your Activity
        </div>

        <h2>
            Conversion History
        </h2>

        <p>
            View and manage your recent conversions.
        </p>

    </div>



    <!-- ================= STATISTICS ================= -->

    <div
        class="feature-grid"
        style="margin-bottom:30px;">


        <div class="card">

            <div class="feature-icon">
                🔢
            </div>

            <h3 id="totalConversions">
                0
            </h3>

            <p>
                Total Conversions
            </p>

        </div>



        <div class="card">

            <div class="feature-icon">
                📏
            </div>

            <h3 id="unitConversions">
                0
            </h3>

            <p>
                Unit Conversions
            </p>

        </div>



        <div class="card">

            <div class="feature-icon">
                💰
            </div>

            <h3 id="currencyConversions">
                0
            </h3>

            <p>
                Currency Conversions
            </p>

        </div>

    </div>



    <!-- ================= HISTORY CARD ================= -->

    <div class="converter-card">


        <!-- TOOLBAR -->

        <div
            style="
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:15px;
                margin-bottom:25px;
                flex-wrap:wrap;
            ">


            <div>

                <h3>
                    Recent Conversions
                </h3>

                <p
                    style="
                        color:#6b7280;
                        margin-top:5px;
                        font-size:14px;
                    ">

                    Your latest 100 conversions

                </p>

            </div>



            <button
                class="btn btn-secondary"
                onclick="clearHistory()"
                style="margin-left:0;">

                🗑 Clear History

            </button>

        </div>



        <!-- SEARCH + FILTER -->

        <div
            class="form-grid"
            style="margin-bottom:25px;">


            <div class="form-group">

                <label>
                    🔍 Search
                </label>

                <input
                    type="text"
                    id="historySearch"
                    placeholder="Search units or currencies...">

            </div>


            <div class="form-group">

                <label>
                    📂 Category
                </label>

                <select id="historyFilter">

                    <option value="all">
                        All Categories
                    </option>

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

                    <option value="currency">
                        Currency
                    </option>

                </select>

            </div>

        </div>



        <!-- HISTORY TABLE -->

        <div class="table-container">

            <table>

                <thead>

                    <tr>

                        <th>
                            Type
                        </th>

                        <th>
                            Conversion
                        </th>

                        <th>
                            Result
                        </th>

                        <th>
                            Date
                        </th>

                        <th>
                            Action
                        </th>

                    </tr>

                </thead>


                <tbody id="historyTable">

                    <tr>

                        <td
                            colspan="5"
                            style="text-align:center;">

                            Loading history...

                        </td>

                    </tr>

                </tbody>

            </table>

        </div>


    </div>


</main>



<!-- ================= FOOTER ================= -->

<footer class="footer">

    <p>
        © 2026 ConvertX — Smart Unit & Currency Converter
    </p>

</footer>



<script src="js/history.js"></script>

<script src="js/theme.js"></script>
<script src="js/i18n.js"></script>
<script src="js/motion.js"></script>
<script src="js/pwa.js"></script>
</body>

</html>