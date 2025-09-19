Weather and News Aggregator App
Overview
This is a mobile application built with React Native and TypeScript that aggregates weather information and news headlines. A key feature of the app is its unique ability to filter news articles based on the current weather conditions, providing a personalized and context-aware user experience.

Features
Weather Information:

Fetches and displays current weather data based on the user's location.

Shows temperature, a brief description of weather conditions, and a five-day forecast.

Uses the OpenWeatherMap API for all weather-related data.

News Headlines:

Fetches the latest news headlines from various sources.

Displays headlines, brief descriptions, and links to the full articles.

Uses the NewsAPI for news content.

Weather-Based News Filtering:

Implements a unique filtering logic to categorize news:

Cold Weather: Displays "depressing" news headlines.

Hot Weather: Displays "fear-related" news articles.

Cool Weather: Displays news articles about "winning and happiness."

Settings:

Allows the user to toggle between Celsius and Fahrenheit for temperature display.

Enables the user to select their preferred news categories.

Technical Specifications
Front-end Framework: React Native

Programming Language: TypeScript


APIs:

Weather Data: OpenWeatherMap API

News Headlines: NewsAPI

Responsive Design: The app's UI is designed to be responsive and function seamlessly across different mobile screen sizes.

Screenshots
[ ![Home Screen](screenshots/weather.jpg)] 
[ ![News and settings ](screenshots/newsandsettings.jpg)] 

Home Screen: Shows the combined weather and news view.

Settings Screen: Demonstrates the temperature unit and news category selectors.

Environment Setup
This project was developed and tested with the following environment:

Node.js: v22.19.0

Getting Started
Follow these steps to set up and run the project on your local machine.

Install dependencies:

npm install
# or
yarn install

Run the app:

npx react-native run-android
# or
npx react-native run-ios

License
This project is licensed under the MIT License.