# Treasury Lens

An interactive filing-to-filing analysis for financial reporters covering DeFi Development Corp. on Solana. The reader chooses an earlier disclosure, moves the SOL price, and exports a source-labelled research card.

On 7 December 2026 DFDV reported 2,633,717 SOL and equivalents. On 14 December it reported 2,638,966. The increase of 5,249 units cushions a **0.199%** decline in the SOL price before the gross dollar value crosses the earlier baseline. The threshold is independent of the reference price. At the saved pool observation, the extra units represent about **$299,976**.

## Run it

Open **Treasury-Lens.html** in a browser. This self-contained edition includes all four filings’ reported balances, the original selected pool record, scenario math and downloadable SVG cards. The source links open the SEC exhibits. “Refresh pool quote” makes one optional request to the public API. An unsuccessful request preserves the last successful observation and its time. Browsers that limit network requests from local files can use the web-server version.

For local development, run `python3 -m http.server 8000` here and open `http://localhost:8000`. The application has no dependencies, account, wallet or secret. Deploy this directory to a static host. The included `.env.example` documents the key-free configuration.

## How CoinGecko API is used

The engine validates GeckoTerminal’s SOL/USDC pool identity, checks both token mints, reads the SOL-side USD price, and uses it to reprice the two reported balances and separate the effects of changed units and changed price. The refresh reads this [CoinGecko onchain market-data endpoint](https://api.geckoterminal.com/api/v2/networks/solana/pools/Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE). [Data provided by CoinGecko](https://www.coingecko.com/en/api).

The packaged market observation is timestamped **14 December 2026, 12:39:30 UTC**. Its preserved API record and exact original request are in [quote.json](data/quote.json). That capture used the wrapped SOL mint’s public pool list and selected this Orca pool. Refreshing uses the corresponding individual pool endpoint. The timestamp is the read time, not a guarantee about the time of a particular trade.

## How Solana is used

The market source is the Orca Whirlpool at `Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE` on Solana mainnet. The parser requires the wrapped SOL base mint `So11111111111111111111111111111111111111112` and the native USDC quote mint `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`. Issuer balances come separately from SEC exhibits. Their publication dates do not imply public disclosure of corporate wallet addresses.

## Sources and method

[filings.json](data/filings.json) holds four issuer reports, published 26 Oct, 2 Nov, 7 Dec and 14 Dec 2026. Sources are linked beside every row in the app. The series is a selection of disclosures. Omitted weeks are not interpolated.

Let A and B be the earlier and later SOL-equivalent balances, P the common reference price and s the hypothetical fractional shock. The baseline is A × P. The new balance under the shock is B × P × (1 + s). The attribution uses (B − A) × P for the change in units and B × P × s for the change in price. Solving for equal valuations gives the cushion 1 − A/B.

This is a fixed-price comparison with a hypothetical shock. Gross exposure excludes debt, other assets, stock dilution and trading costs. It estimates neither share value nor the actual return between the filing dates. A SOL equivalent is valued at one SOL. Changes in the market value of liquid staking instruments relative to SOL can make actual values diverge.

## Research card captures

The app previews and exports a research card for the currently selected comparison. The three captures below show its card preview at the original aspect ratio. The [29.8-second walkthrough](demo/Treasury-Lens-demo.mp4) runs the actual generator through a sequence of price moves and baseline changes. It includes on-screen English captions.

![Weekly comparison at a one percent decline](demo/week.png)
![Weekly comparison at a five percent decline](demo/shock.png)
![Comparison with the October filing](demo/october.png)

## Reproduce

Run `node --test test.mjs` for offline checks, `node export.mjs` to regenerate the three SVG outputs, and `python3 bundle.py` to rebuild the self-contained HTML. The source application starts at [index.html](index.html). Node 18+ and Python 3 suffice for the tests and bundle. An internet connection is needed only for live market refresh and external links.

This project and its filing analysis were created on 14 December 2026 for the Analytics, Data & Media track. AI assisted with implementation and editorial presentation.
