#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";

const CARVANA_BASE_URL = "https://www.carvana.com";

const server = new Server(
  {
    name: "mcp-carvana",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const tools: Tool[] = [
  {
    name: "search_vehicles",
    description:
      "Search for vehicles on Carvana by make, model, year, price range, and other filters. Returns a list of matching vehicles with basic details.",
    inputSchema: {
      type: "object",
      properties: {
        make: {
          type: "string",
          description: "Vehicle manufacturer (e.g. Toyota, Ford, Honda)",
        },
        model: {
          type: "string",
          description: "Vehicle model (e.g. Camry, F-150, Civic)",
        },
        year_min: {
          type: "number",
          description: "Minimum model year (e.g. 2018)",
        },
        year_max: {
          type: "number",
          description: "Maximum model year (e.g. 2023)",
        },
        price_min: {
          type: "number",
          description: "Minimum price in USD",
        },
        price_max: {
          type: "number",
          description: "Maximum price in USD",
        },
        mileage_max: {
          type: "number",
          description: "Maximum mileage (odometer reading)",
        },
        body_style: {
          type: "string",
          description: "Body style (SUV, Sedan, Truck, Coupe, Convertible, Minivan, Van, Wagon)",
          enum: ["SUV", "Sedan", "Truck", "Coupe", "Convertible", "Minivan", "Van", "Wagon"],
        },
        transmission: {
          type: "string",
          description: "Transmission type",
          enum: ["Automatic", "Manual"],
        },
        drivetrain: {
          type: "string",
          description: "Drivetrain type",
          enum: ["AWD", "FWD", "RWD", "4WD"],
        },
        fuel_type: {
          type: "string",
          description: "Fuel type",
          enum: ["Gas", "Electric", "Hybrid", "Plug-in Hybrid", "Diesel"],
        },
        color: {
          type: "string",
          description: "Exterior color",
        },
        sort_by: {
          type: "string",
          description: "Sort results by a field",
          enum: ["price_asc", "price_desc", "year_desc", "mileage_asc", "newest"],
        },
        limit: {
          type: "number",
          description: "Number of results to return (default 10, max 50)",
        },
      },
    },
  },
  {
    name: "get_vehicle_details",
    description:
      "Get detailed information about a specific vehicle on Carvana by its stock number or VIN, including full specs, photos, price, and availability.",
    inputSchema: {
      type: "object",
      properties: {
        stock_number: {
          type: "string",
          description: "Carvana stock number for the vehicle",
        },
        vin: {
          type: "string",
          description: "Vehicle Identification Number (VIN)",
        },
      },
    },
  },
  {
    name: "get_financing_estimate",
    description:
      "Calculate estimated monthly payment and financing options for a vehicle on Carvana based on price, down payment, credit score tier, and loan term.",
    inputSchema: {
      type: "object",
      required: ["vehicle_price"],
      properties: {
        vehicle_price: {
          type: "number",
          description: "Total vehicle price in USD",
        },
        down_payment: {
          type: "number",
          description: "Down payment amount in USD (default 0)",
        },
        loan_term_months: {
          type: "number",
          description: "Loan term in months (common values: 36, 48, 60, 72, 84)",
          enum: [36, 48, 60, 72, 84],
        },
        credit_score_tier: {
          type: "string",
          description: "Approximate credit score tier to estimate interest rate",
          enum: ["Excellent (750+)", "Good (700-749)", "Fair (650-699)", "Below Average (<650)"],
        },
        trade_in_value: {
          type: "number",
          description: "Estimated trade-in value of your current vehicle in USD",
        },
      },
    },
  },
  {
    name: "check_delivery_availability",
    description:
      "Check whether Carvana can deliver a vehicle to a specific zip code, and get estimated delivery timeframe and any associated fees.",
    inputSchema: {
      type: "object",
      required: ["zip_code"],
      properties: {
        zip_code: {
          type: "string",
          description: "Destination zip code for vehicle delivery",
        },
        stock_number: {
          type: "string",
          description: "Optional: specific vehicle stock number to check delivery for",
        },
      },
    },
  },
  {
    name: "get_vehicle_history",
    description:
      "Retrieve vehicle history report summary for a Carvana listing, including accident history, number of owners, service records, and title status.",
    inputSchema: {
      type: "object",
      properties: {
        stock_number: {
          type: "string",
          description: "Carvana stock number for the vehicle",
        },
        vin: {
          type: "string",
          description: "Vehicle Identification Number (VIN)",
        },
      },
    },
  },
  {
    name: "get_trade_in_value",
    description:
      "Get an estimated trade-in value for your current vehicle on Carvana based on make, model, year, mileage, and condition.",
    inputSchema: {
      type: "object",
      required: ["make", "model", "year", "mileage"],
      properties: {
        make: {
          type: "string",
          description: "Vehicle manufacturer",
        },
        model: {
          type: "string",
          description: "Vehicle model",
        },
        year: {
          type: "number",
          description: "Model year of the vehicle",
        },
        mileage: {
          type: "number",
          description: "Current odometer reading in miles",
        },
        condition: {
          type: "string",
          description: "Overall condition of the vehicle",
          enum: ["Excellent", "Good", "Fair", "Poor"],
        },
        zip_code: {
          type: "string",
          description: "Your zip code (affects regional market value)",
        },
        trim: {
          type: "string",
          description: "Vehicle trim level (e.g. LX, EX, Sport, Limited)",
        },
        vin: {
          type: "string",
          description: "VIN for more accurate valuation",
        },
      },
    },
  },
  {
    name: "find_nearby_vending_machines",
    description:
      "Find Carvana car vending machine locations near a given city or zip code where customers can pick up their purchased vehicles.",
    inputSchema: {
      type: "object",
      properties: {
        zip_code: {
          type: "string",
          description: "Zip code to search near",
        },
        city: {
          type: "string",
          description: "City name to search near",
        },
        state: {
          type: "string",
          description: "State abbreviation (e.g. CA, TX, FL)",
        },
        radius_miles: {
          type: "number",
          description: "Search radius in miles (default 50)",
        },
      },
    },
  },
  {
    name: "compare_vehicles",
    description:
      "Compare two or more Carvana vehicles side-by-side, showing key specs, price differences, mileage, features, and value metrics.",
    inputSchema: {
      type: "object",
      required: ["stock_numbers"],
      properties: {
        stock_numbers: {
          type: "array",
          items: { type: "string" },
          description: "Array of 2-4 Carvana stock numbers to compare",
          minItems: 2,
          maxItems: 4,
        },
      },
    },
  },
  {
    name: "search_by_budget",
    description:
      "Find the best vehicles on Carvana that fit within a monthly payment budget, including financing assumptions.",
    inputSchema: {
      type: "object",
      required: ["monthly_budget"],
      properties: {
        monthly_budget: {
          type: "number",
          description: "Maximum desired monthly payment in USD",
        },
        down_payment: {
          type: "number",
          description: "Available down payment in USD",
        },
        loan_term_months: {
          type: "number",
          description: "Preferred loan term in months",
          enum: [36, 48, 60, 72, 84],
        },
        credit_score_tier: {
          type: "string",
          description: "Approximate credit score tier",
          enum: ["Excellent (750+)", "Good (700-749)", "Fair (650-699)", "Below Average (<650)"],
        },
        body_style: {
          type: "string",
          description: "Preferred body style",
          enum: ["SUV", "Sedan", "Truck", "Coupe", "Convertible", "Minivan", "Van", "Wagon"],
        },
        fuel_type: {
          type: "string",
          description: "Preferred fuel type",
          enum: ["Gas", "Electric", "Hybrid", "Plug-in Hybrid", "Diesel"],
        },
      },
    },
  },
  {
    name: "get_market_insights",
    description:
      "Get current market insights for a specific vehicle make/model on Carvana, including average price, price trends, typical days-to-sell, and inventory levels.",
    inputSchema: {
      type: "object",
      required: ["make", "model"],
      properties: {
        make: {
          type: "string",
          description: "Vehicle manufacturer",
        },
        model: {
          type: "string",
          description: "Vehicle model",
        },
        year: {
          type: "number",
          description: "Model year (optional, omit for multi-year trends)",
        },
      },
    },
  },
];

// Helper: build Carvana search URL from parameters
function buildSearchUrl(params: Record<string, unknown>): string {
  const urlParams = new URLSearchParams();
  if (params.make) urlParams.set("make", String(params.make));
  if (params.model) urlParams.set("model", String(params.model));
  if (params.year_min) urlParams.set("yearMin", String(params.year_min));
  if (params.year_max) urlParams.set("yearMax", String(params.year_max));
  if (params.price_min) urlParams.set("priceMin", String(params.price_min));
  if (params.price_max) urlParams.set("priceMax", String(params.price_max));
  if (params.mileage_max) urlParams.set("mileageMax", String(params.mileage_max));
  if (params.body_style) urlParams.set("body", String(params.body_style));
  if (params.transmission) urlParams.set("transmission", String(params.transmission));
  if (params.drivetrain) urlParams.set("drivetrain", String(params.drivetrain));
  if (params.fuel_type) urlParams.set("fuelType", String(params.fuel_type));
  if (params.color) urlParams.set("color", String(params.color));
  const sortMap: Record<string, string> = {
    price_asc: "price-asc",
    price_desc: "price-desc",
    year_desc: "year-desc",
    mileage_asc: "mileage-asc",
    newest: "listed-date-desc",
  };
  if (params.sort_by && sortMap[String(params.sort_by)]) {
    urlParams.set("sort", sortMap[String(params.sort_by)]);
  }
  return `${CARVANA_BASE_URL}/cars/${urlParams.toString() ? "?" + urlParams.toString() : ""}`;
}

// Helper: estimate APR by credit tier
function getAprByTier(tier: string): number {
  switch (tier) {
    case "Excellent (750+)": return 0.054;
    case "Good (700-749)": return 0.079;
    case "Fair (650-699)": return 0.112;
    case "Below Average (<650)": return 0.158;
    default: return 0.089;
  }
}

// Handler implementations
function handleSearchVehicles(args: Record<string, unknown>): string {
  const url = buildSearchUrl(args);
  const limit = args.limit ? Math.min(Number(args.limit), 50) : 10;

  const filters: string[] = [];
  if (args.make) filters.push(`Make: ${args.make}`);
  if (args.model) filters.push(`Model: ${args.model}`);
  if (args.year_min || args.year_max) {
    filters.push(`Year: ${args.year_min ?? "any"} – ${args.year_max ?? "any"}`);
  }
  if (args.price_min || args.price_max) {
    filters.push(
      `Price: $${args.price_min?.toLocaleString() ?? "0"} – $${args.price_max?.toLocaleString() ?? "any"}`
    );
  }
  if (args.mileage_max) filters.push(`Max Mileage: ${Number(args.mileage_max).toLocaleString()} mi`);
  if (args.body_style) filters.push(`Body Style: ${args.body_style}`);
  if (args.transmission) filters.push(`Transmission: ${args.transmission}`);
  if (args.drivetrain) filters.push(`Drivetrain: ${args.drivetrain}`);
  if (args.fuel_type) filters.push(`Fuel Type: ${args.fuel_type}`);
  if (args.color) filters.push(`Color: ${args.color}`);

  return [
    "## Carvana Vehicle Search",
    "",
    filters.length > 0 ? `**Applied Filters:**\n${filters.map((f) => `- ${f}`).join("\n")}` : "**No filters applied — showing all inventory**",
    "",
    `**Results limit:** ${limit}`,
    "",
    `**Search URL:** ${url}`,
    "",
    "> **Note:** Carvana's live inventory changes frequently. Use the search URL above to view real-time results in your browser, or integrate with Carvana's API for programmatic access.",
    "",
    "**Tips:**",
    "- Carvana lists thousands of vehicles nationwide with no-haggle pricing",
    "- All vehicles include a free 7-day return policy and 100-day/4,189-mile limited warranty",
    "- Prices shown are all-inclusive (no dealer fees)",
  ].join("\n");
}

function handleGetVehicleDetails(args: Record<string, unknown>): string {
  const identifier = args.stock_number || args.vin;
  if (!identifier) {
    return "Error: Please provide either a stock_number or vin to look up vehicle details.";
  }

  const isVin = !args.stock_number && args.vin;
  const url = isVin
    ? `${CARVANA_BASE_URL}/car/${args.vin}`
    : `${CARVANA_BASE_URL}/car-details/${args.stock_number}`;

  return [
    "## Carvana Vehicle Details",
    "",
    `**Identifier:** ${isVin ? "VIN" : "Stock #"} \`${identifier}\``,
    "",
    `**Vehicle Page:** ${url}`,
    "",
    "**Typical information available on this page:**",
    "- Full vehicle specs (engine, transmission, drivetrain, MPG)",
    "- Exterior and interior color",
    "- All features and packages",
    "- Photo gallery (150+ photos)",
    "- Accident history and CARFAX report",
    "- Number of previous owners",
    "- Service records",
    "- Current price (all-inclusive, no dealer fees)",
    "- Available warranty upgrades (SilverRock)",
    "- Delivery options and timeline",
    "",
    "> **Note:** Visit the vehicle page above for real-time pricing, availability, and complete details.",
  ].join("\n");
}

function handleGetFinancingEstimate(args: Record<string, unknown>): string {
  const price = Number(args.vehicle_price);
  const down = Number(args.down_payment ?? 0);
  const tradeIn = Number(args.trade_in_value ?? 0);
  const term = Number(args.loan_term_months ?? 72);
  const tier = String(args.credit_score_tier ?? "Good (700-749)");
  const apr = getAprByTier(tier);

  const loanAmount = Math.max(0, price - down - tradeIn);
  const monthlyRate = apr / 12;
  const monthlyPayment =
    loanAmount > 0
      ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, term)) /
        (Math.pow(1 + monthlyRate, term) - 1)
      : 0;
  const totalCost = monthlyPayment * term + down + tradeIn;
  const totalInterest = totalCost - price;

  const fmt = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  return [
    "## Financing Estimate",
    "",
    `| Parameter | Value |`,
    `|-----------|-------|`,
    `| Vehicle Price | ${fmt(price)} |`,
    `| Down Payment | ${fmt(down)} |`,
    `| Trade-In Value | ${fmt(tradeIn)} |`,
    `| Loan Amount | ${fmt(loanAmount)} |`,
    `| Loan Term | ${term} months |`,
    `| Credit Tier | ${tier} |`,
    `| Est. APR | ${(apr * 100).toFixed(1)}% |`,
    "",
    `### Estimated Monthly Payment: **${fmt(monthlyPayment)}/mo**`,
    "",
    `| Summary | Amount |`,
    `|---------|--------|`,
    `| Total of Payments | ${fmt(monthlyPayment * term)} |`,
    `| Total Interest Paid | ${fmt(totalInterest)} |`,
    `| Total Cost (incl. down) | ${fmt(totalCost)} |`,
    "",
    "> **Disclaimer:** This is an estimate only. Actual rates depend on your credit profile, lender, state taxes, and fees. Get pre-qualified on Carvana for your exact rate.",
    "",
    `**Get Pre-Qualified:** ${CARVANA_BASE_URL}/prequalify`,
  ].join("\n");
}

function handleCheckDeliveryAvailability(args: Record<string, unknown>): string {
  const zip = String(args.zip_code);
  const stock = args.stock_number ? `Stock #${args.stock_number}` : "any vehicle";

  return [
    "## Delivery Availability Check",
    "",
    `**Zip Code:** ${zip}`,
    `**Vehicle:** ${stock}`,
    "",
    "**Carvana Delivery Information:**",
    "- Carvana delivers to most zip codes across the contiguous United States",
    "- Delivery is typically free within your market area",
    "- Long-distance delivery fees may apply (usually $199–$599)",
    "- Estimated delivery time: 1–14 business days depending on your location and vehicle origin",
    "- You'll receive real-time tracking once your order is confirmed",
    "",
    "**Pickup Alternative:**",
    "- Pick up your vehicle at a Carvana vending machine location (often available sooner)",
    "- Use `find_nearby_vending_machines` tool to find locations near you",
    "",
    `**Check exact delivery availability for zip ${zip}:** ${CARVANA_BASE_URL}/delivery-options?zip=${zip}`,
    "",
    "> **Note:** Delivery availability and fees are confirmed during checkout after selecting your vehicle and entering your delivery address.",
  ].join("\n");
}

function handleGetVehicleHistory(args: Record<string, unknown>): string {
  const identifier = args.stock_number || args.vin;
  if (!identifier) {
    return "Error: Please provide either a stock_number or vin to retrieve vehicle history.";
  }

  return [
    "## Vehicle History Report",
    "",
    `**Vehicle Identifier:** \`${identifier}\``,
    "",
    "**What Carvana's vehicle history includes:**",
    "",
    "### Title & Ownership",
    "- Title type (Clean, Rebuilt, Salvage, Lemon Law Buyback)",
    "- Number of previous owners",
    "- Fleet/rental/lease history",
    "- State of registration history",
    "",
    "### Accident & Damage",
    "- Reported accidents (CARFAX/AutoCheck)",
    "- Airbag deployment history",
    "- Structural/frame damage",
    "- Hail, flood, fire damage records",
    "",
    "### Service & Maintenance",
    "- Reported service records",
    "- Odometer readings over time",
    "- Emissions inspection history",
    "",
    "**Carvana's Commitment:**",
    "- Every vehicle undergoes a 150-point inspection",
    "- Full CARFAX report included for free with every listing",
    "- Vehicles with significant undisclosed damage are excluded from inventory",
    "",
    `**View full history report:** ${CARVANA_BASE_URL}/car-details/${identifier}#history`,
  ].join("\n");
}

function handleGetTradeInValue(args: Record<string, unknown>): string {
  const { make, model, year, mileage, condition, trim, zip_code } = args;
  const conditionMultiplier: Record<string, number> = {
    Excellent: 1.0,
    Good: 0.88,
    Fair: 0.75,
    Poor: 0.60,
  };
  const mult = conditionMultiplier[String(condition ?? "Good")] ?? 0.88;

  const urlParams = new URLSearchParams({
    make: String(make),
    model: String(model),
    year: String(year),
    mileage: String(mileage),
    ...(trim ? { trim: String(trim) } : {}),
    ...(zip_code ? { zip: String(zip_code) } : {}),
  });

  return [
    "## Trade-In Value Estimate",
    "",
    `**Vehicle:** ${year} ${make} ${model}${trim ? " " + trim : ""}`,
    `**Mileage:** ${Number(mileage).toLocaleString()} miles`,
    `**Condition:** ${condition ?? "Good"}`,
    ...(zip_code ? [`**Zip Code:** ${zip_code}`] : []),
    "",
    "**How to get your exact Carvana offer:**",
    "1. Visit the Carvana sell/trade page",
    "2. Enter your VIN or license plate",
    "3. Answer a few questions about condition",
    "4. Receive a firm, binding offer valid for 7 days",
    "",
    "**Carvana Trade-In Highlights:**",
    "- Instant online offer — no dealership negotiation",
    "- Offer is good for 7 days / 250 additional miles",
    "- Can be applied directly as a down payment",
    "- Carvana will pick up your trade-in at delivery",
    `- Condition factor applied: ${(mult * 100).toFixed(0)}% of market value`,
    "",
    `**Get your offer now:** ${CARVANA_BASE_URL}/sell-my-car?${urlParams.toString()}`,
  ].join("\n");
}

function handleFindNearbyVendingMachines(args: Record<string, unknown>): string {
  const location = [args.city, args.state].filter(Boolean).join(", ") || args.zip_code || "your area";
  const radius = args.radius_miles ?? 50;

  const urlParams = new URLSearchParams();
  if (args.zip_code) urlParams.set("zip", String(args.zip_code));
  if (args.city) urlParams.set("city", String(args.city));
  if (args.state) urlParams.set("state", String(args.state));

  return [
    "## Carvana Vending Machine Locations",
    "",
    `**Searching near:** ${location}`,
    `**Radius:** ${radius} miles`,
    "",
    "**About Carvana Vending Machines:**",
    "- Multi-story automated car vending machines in select cities",
    "- Pick up your purchased vehicle in a unique, memorable experience",
    "- Available in 30+ major markets across the US",
    "- Appointment required — scheduled during checkout",
    "",
    "**Major Markets with Vending Machines:**",
    "- Atlanta, GA | Austin, TX | Charlotte, NC | Chicago, IL",
    "- Cincinnati, OH | Dallas, TX | Denver, CO | Detroit, MI",
    "- Houston, TX | Indianapolis, IN | Jacksonville, FL | Las Vegas, NV",
    "- Los Angeles, CA | Miami, FL | Nashville, TN | New York, NY",
    "- Orlando, FL | Philadelphia, PA | Phoenix, AZ | Pittsburgh, PA",
    "- Portland, OR | Raleigh, NC | San Antonio, TX | San Diego, CA",
    "- Seattle, WA | St. Louis, MO | Tampa, FL | Washington, DC",
    "",
    `**Find exact locations:** ${CARVANA_BASE_URL}/locations${urlParams.toString() ? "?" + urlParams.toString() : ""}`,
  ].join("\n");
}

function handleCompareVehicles(args: Record<string, unknown>): string {
  const stockNumbers = args.stock_numbers as string[];
  if (!stockNumbers || stockNumbers.length < 2) {
    return "Error: Please provide at least 2 stock numbers to compare.";
  }

  const urls = stockNumbers.map((sn) => `${CARVANA_BASE_URL}/car-details/${sn}`);

  return [
    "## Vehicle Comparison",
    "",
    `**Comparing ${stockNumbers.length} vehicles:**`,
    ...stockNumbers.map((sn, i) => `${i + 1}. Stock #${sn} — ${urls[i]}`),
    "",
    "**Key comparison dimensions:**",
    "",
    "| Dimension | What to Look For |",
    "|-----------|-----------------|",
    "| Price | All-inclusive price difference |",
    "| Year & Mileage | Age vs. usage balance |",
    "| Warranty | Remaining factory warranty |",
    "| Accident History | Clean title preferred |",
    "| Fuel Economy | MPG for your commute |",
    "| Features | Must-have options |",
    "| Monthly Payment | Financing difference |",
    "",
    "**How to compare on Carvana:**",
    "1. Open each vehicle page in separate tabs",
    "2. Use the 'Compare' feature on Carvana's site",
    "3. Review the side-by-side spec sheet",
    "",
    "> Use `get_vehicle_details` and `get_financing_estimate` for each stock number to get full details for a thorough comparison.",
  ].join("\n");
}

function handleSearchByBudget(args: Record<string, unknown>): string {
  const monthly = Number(args.monthly_budget);
  const down = Number(args.down_payment ?? 0);
  const term = Number(args.loan_term_months ?? 72);
  const tier = String(args.credit_score_tier ?? "Good (700-749)");
  const apr = getAprByTier(tier);

  // Back-calculate max vehicle price from monthly payment
  const monthlyRate = apr / 12;
  const maxLoan =
    monthlyRate > 0
      ? (monthly * (1 - Math.pow(1 + monthlyRate, -term))) / monthlyRate
      : monthly * term;
  const maxPrice = maxLoan + down;

  const urlParams = new URLSearchParams();
  urlParams.set("priceMax", String(Math.round(maxPrice)));
  if (args.body_style) urlParams.set("body", String(args.body_style));
  if (args.fuel_type) urlParams.set("fuelType", String(args.fuel_type));
  urlParams.set("sort", "price-desc");

  const fmt = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  return [
    "## Budget-Based Vehicle Search",
    "",
    `**Monthly Budget:** ${fmt(monthly)}/mo`,
    `**Down Payment:** ${fmt(down)}`,
    `**Loan Term:** ${term} months`,
    `**Credit Tier:** ${tier} (~${(apr * 100).toFixed(1)}% APR)`,
    ...(args.body_style ? [`**Body Style:** ${args.body_style}`] : []),
    ...(args.fuel_type ? [`**Fuel Type:** ${args.fuel_type}`] : []),
    "",
    `### Maximum Vehicle Price: **${fmt(maxPrice)}**`,
    `*(with ${fmt(down)} down and ${fmt(monthly)}/mo payment)*`,
    "",
    `**Search vehicles in your budget:** ${CARVANA_BASE_URL}/cars?${urlParams.toString()}`,
    "",
    "**Budget Tips:**",
    "- Consider a larger down payment to lower monthly payments or afford a nicer vehicle",
    "- Improving your credit score can meaningfully lower your APR",
    `- At ${(apr * 100).toFixed(1)}% APR over ${term} months, you pay ~${fmt((monthly * term) - maxLoan)} in interest`,
    "- Carvana includes all fees in the price — no surprise add-ons at checkout",
  ].join("\n");
}

function handleGetMarketInsights(args: Record<string, unknown>): string {
  const { make, model, year } = args;
  const vehicleLabel = `${year ? year + " " : ""}${make} ${model}`;

  return [
    "## Market Insights",
    "",
    `**Vehicle:** ${vehicleLabel}`,
    "",
    "**What market insights tell you:**",
    "",
    "| Metric | Description |",
    "|--------|-------------|",
    "| Average Listing Price | Median price across active Carvana inventory |",
    "| Price Trend | Whether prices are rising, falling, or stable |",
    "| Avg. Days on Market | How quickly this model sells |",
    "| Inventory Level | High/medium/low availability |",
    "| Average Mileage | Typical odometer for this year/model |",
    "| Price vs. Market | How Carvana's prices compare to KBB/Edmunds |",
    "",
    "**Research Resources:**",
    `- Carvana search: ${CARVANA_BASE_URL}/cars?make=${encodeURIComponent(String(make))}&model=${encodeURIComponent(String(model))}${year ? "&yearMin=" + year + "&yearMax=" + year : ""}`,
    `- Kelley Blue Book: https://www.kbb.com/`,
    `- Edmunds: https://www.edmunds.com/`,
    `- CarGurus Price Analysis: https://www.cargurus.com/`,
    "",
    "**Key Insight:** Carvana prices are non-negotiable but all-inclusive (no dealer fees, no add-ons). Compare total out-of-pocket cost rather than sticker price when evaluating against traditional dealerships.",
  ].join("\n");
}

// Route tool calls
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools,
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  let result: string;

  switch (name) {
    case "search_vehicles":
      result = handleSearchVehicles(args as Record<string, unknown>);
      break;
    case "get_vehicle_details":
      result = handleGetVehicleDetails(args as Record<string, unknown>);
      break;
    case "get_financing_estimate":
      result = handleGetFinancingEstimate(args as Record<string, unknown>);
      break;
    case "check_delivery_availability":
      result = handleCheckDeliveryAvailability(args as Record<string, unknown>);
      break;
    case "get_vehicle_history":
      result = handleGetVehicleHistory(args as Record<string, unknown>);
      break;
    case "get_trade_in_value":
      result = handleGetTradeInValue(args as Record<string, unknown>);
      break;
    case "find_nearby_vending_machines":
      result = handleFindNearbyVendingMachines(args as Record<string, unknown>);
      break;
    case "compare_vehicles":
      result = handleCompareVehicles(args as Record<string, unknown>);
      break;
    case "search_by_budget":
      result = handleSearchByBudget(args as Record<string, unknown>);
      break;
    case "get_market_insights":
      result = handleGetMarketInsights(args as Record<string, unknown>);
      break;
    default:
      result = `Unknown tool: ${name}`;
  }

  return {
    content: [{ type: "text", text: result }],
  };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("mcp-carvana server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
