# Answer format

Every prompt ends with a request for one block of JSON. The app looks for that block in the pasted text and ignores everything around it.

## Example

```json
{
  "carsearch": 1,
  "checked": "2026-12-20",
  "cars": [
    {
      "id": null,
      "title": "Volkswagen Golf 1.5 TSI Life",
      "make": "Volkswagen",
      "model": "Golf",
      "plate": null,
      "price": 13950,
      "year": 2019,
      "km": 82000,
      "fuel": "petrol",
      "gear": "auto",
      "hp": 130,
      "town": "Utrecht",
      "distance_km": 12,
      "seller": "dealer",
      "seller_name": "Example Garage",
      "apk": "2027-05-01",
      "score": 8,
      "note": "Well maintained, tow bar fitted.",
      "listings": [
        {
          "site": "Marktplaats",
          "url": "https://www.marktplaats.nl/v/auto-s/volkswagen/m2100000001-golf",
          "price": 13950,
          "listed": "2026-12-11",
          "status": "for_sale",
          "checked": "2026-12-20"
        }
      ]
    }
  ]
}
```

## Top level

| Field | Meaning |
| --- | --- |
| `carsearch` | Version of the format, always `1` |
| `checked` | Date of the search. Used for cars and listings without their own date |
| `cars` | List of cars |

## Car

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | text or `null` | The id from the prompt, such as `c3`, for a car the app already knows. `null` for a new car |
| `title` | text | Make, model and trim |
| `make`, `model` | text | Used to recognise duplicates |
| `plate` | text or `null` | Licence plate |
| `price` | number | Asking price in euros |
| `year` | number | Year of manufacture |
| `km` | number | Mileage in kilometres |
| `fuel` | text | `petrol`, `diesel`, `hybrid`, `phev`, `ev`, `lpg` or `cng` |
| `gear` | text | `manual` or `auto` |
| `hp` | number or `null` | Power in horsepower |
| `town` | text | Where the car is |
| `distance_km` | number or `null` | Distance from the visitor's place |
| `seller` | text | `private` or `dealer` |
| `seller_name` | text or `null` | Name of the dealer |
| `apk` | date or `null` | Date until which the Dutch inspection is valid |
| `score` | number | The agent's mark for the deal, from 1 to 10 |
| `note` | text | One short sentence |
| `listings` | list | Every place where the car is offered, at most 12 |

A car needs a title, or a make and model, and at least one of these: a listing with a link, an `id` or a plate.

## Listing

| Field | Type | Meaning |
| --- | --- | --- |
| `site` | text | Name of the site. If it is missing, the app shows the domain |
| `url` | text | Direct link to the listing |
| `price` | number | Price on that site |
| `listed` | date or `null` | Date it was posted |
| `status` | text | See below |
| `checked` | date | Date the agent opened the page |

| Status | Meaning |
| --- | --- |
| `for_sale` | Still for sale |
| `reserved` | Reserved |
| `sold` | The page says it is sold |
| `gone` | The listing no longer exists, or its link ends up on a general search page |
| `unknown` | The agent could not open the page |

Dates are written as `YYYY-MM-DD`. Numbers have no separators or units. Anything that is not stated is `null`.

## What the app forgives

Agents do not always follow a format exactly. These deviations are accepted:

- text before or after the block, and several blocks in one answer
- a bare list of cars, or a single car
- a trailing comma, and curly quotes if the whole block uses them
- an answer that was cut off: the complete cars are kept and the visitor gets a warning
- numbers such as `"€ 14.950,-"` or `"82.000 km"`
- dates such as `14-12-2026`
- common words in Dutch and English for status, fuel, transmission and seller, such as `verkocht` or `Benzine`
- a link written as `[text](https://…)`

Reading stops after 3 million characters.

## Copying to another device

**Copy data** on the results page produces the same format, with four extra fields per car: `star` (favourite), `hidden` (not for me), `reason` (why not) and `first_seen`. Pasting it on another device adds the cars there. The price history is not included.
