import commandLineArgs from 'command-line-args';
import csvParser from 'csv-parser';
import fs from 'fs';

const args = [
    { name: "day", type: String, multiple: false, defaultOption: "Monday" },
];

type FlightData = {
  'Departure Time': string;
  Destination: string;
  IATA: string;
  FlightNo: string;
  Sunday: string;
  Monday: string;
  Tuesday: string;
  Wednesday: string;
  Thursday: string;
  Friday: string;
  Saturday: string;
};

async function readFlights(filePath: string): Promise<FlightData[]> {
  const flights: FlightData[] = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on("data", (row: FlightData) => {
        flights.push(row);
      })
      .on("end", () => {
        resolve(flights);
      })
      .on("error", (err) => {
        reject(err);
      });
  });
}

async function main() {
  const options = commandLineArgs(args);
  if (!options?.day) {
    console.log("Missing day param");
    return;
  }

  const weekday = options.day;

  const flights = await readFlights('flights.csv');

  const filtered = flights.filter((flight) => {
    return flight[weekday as keyof FlightData] === 'x';
  });

  const sorted = filtered.sort((a,b) => {
    const aTime = a['Departure Time'].split(':')
    const bTime = a['Departure Time'].split(':')
    const aHours = parseInt(aTime[0])
    const bHours = parseInt(bTime[0])
    const aMins = parseInt(aTime[1])
    const bMins = parseInt(bTime[1])
    const aDate = new Date();
    const bDate = new Date();
    aDate.setHours(aHours)
    aDate.setMinutes(aMins)
    bDate.setHours(bHours)
    bDate.setMinutes(bMins)
    return (aDate < bDate) ? 1 : -1;
  })

  console.log(sorted)
}

main();