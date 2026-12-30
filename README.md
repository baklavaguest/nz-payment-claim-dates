# NZ Payment Claim Date Calculator

You've served a payment claim. When's the payment schedule due? When's payment due?

This tool answers both. Pick the day you served it and where you're working. You'll get your two dates, plus every day that wasn't counted and why.

**[Open the calculator](https://baklavaguest.github.io/nz-payment-claim-dates/)**

Made by [CMPC](https://cmpc.co.nz/?src=github-payment-dates), contract management and project control in Auckland. There is also a [payment claim template](https://cmpc.co.nz/free/payment-claim-template?src=github-payment-dates).

Follow CMPC: [LinkedIn](https://www.linkedin.com/company/146664260/), [YouTube](https://www.youtube.com/@cmpc-nz), [Facebook](https://www.facebook.com/profile.php?id=61596799557781)

## How to use it

- Open `index.html` in a browser. It works from your own computer and on GitHub Pages, and it doesn't send your dates anywhere.
- Or, if you're building something, use the engine in your own code:

```js
import { addWorkingDays } from './engine/payment-dates.mjs';

addWorkingDays('2026-12-10', 20, 'auckland').date; // '2027-01-20'
```

Run the tests with `npm test`. You'll need Node 20 or later, and there's nothing else to install.

## The rules in plain words

All section numbers are from the Construction Contracts Act 2002.

1. **The contract comes first.** If your contract sets a time for the payment schedule or for payment, use that time.
2. **Payment schedule.** If the contract is silent, it is due 20 working days after the claim is served (section 22).
3. **Payment.** If the contract is silent, it is due 20 working days after the claim is served (section 18).
4. **Day zero.** The day the claim is served is not counted. Counting starts the next day.
5. **Suspending work.** Work may be suspended if the amount is still unpaid 5 working days after the notice (section 24A). Other conditions apply, so read the section.
6. **Working day** (section 5). These do not count for the sections above:
   - Saturdays and Sundays
   - Waitangi Day, Good Friday, Easter Monday, Anzac Day, the King's Birthday, Matariki and Labour Day
   - the Monday after, when Waitangi Day or Anzac Day falls on a weekend
   - the anniversary day of the province where the work is
   - every day from 24 December to 5 January

## 2027 public holidays

| Date | Holiday |
| --- | --- |
| Friday 1 January to Tuesday 5 January | Not working days (part of 24 December to 5 January) |
| Saturday 6 February and Monday 8 February | Waitangi Day |
| Friday 26 March | Good Friday |
| Monday 29 March | Easter Monday |
| Sunday 25 April and Monday 26 April | Anzac Day |
| Monday 7 June | King's Birthday |
| Friday 25 June | Matariki |
| Monday 25 October | Labour Day |
| Friday 24 December to Friday 31 December | Not working days (part of 24 December to 5 January) |

## 2027 anniversary days

| Area | Date |
| --- | --- |
| Wellington, Manawatu, Whanganui | Monday 25 January |
| Auckland, Northland, Waikato, Bay of Plenty, Gisborne | Monday 1 February |
| Nelson, Tasman, Buller | Monday 1 February |
| Taranaki | Monday 8 March |
| Otago | Monday 22 March |
| Southland | Tuesday 30 March |
| South Canterbury | Monday 27 September |
| Hawke's Bay | Friday 22 October |
| Marlborough | Monday 1 November |
| Canterbury | Friday 12 November |
| Westland | Monday 29 November |
| Chatham Islands | Monday 29 November |

Anniversary days are set by local custom. Employment New Zealand notes that Otago has no single agreed day, and that the day varies across Westland. If your area uses another day, you'll need to check your dates yourself.

## Dates covered

You can use it for claims served from 1 January 2026, as long as your count ends by 31 December 2027. If it runs into 2028 you won't get a date, because official 2028 anniversary days aren't published yet. With 20 working days, you'll see that for claims served from late November 2027.

## Sources

- [Construction Contracts Act 2002](https://www.legislation.govt.nz/act/public/2002/0046/latest/whole.html), sections 5, 18, 22 and 24A
- [Employment New Zealand: public holidays and anniversary dates](https://www.employment.govt.nz/leave-and-holidays/public-holidays/public-holidays-and-anniversary-dates)
- [Govt.nz: dates for public holidays and anniversary days](https://www.govt.nz/browse/work-and-tax/public-holidays-and-work/dates-for-public-holidays-and-anniversary-days)
- [Te Kāhui o Matariki Public Holiday Act 2022](https://www.legislation.govt.nz/act/public/2022/0014/latest/whole.html)

This is general information, not legal advice.

Got a question? We're at info@cmpc.co.nz.

## Licence

MIT. See [LICENSE](LICENSE).
