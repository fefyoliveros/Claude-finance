// Timeline console for each level.
// ind: [name, unit, real series, lowerIsBetter, allowNegative?]
// lever option: [label, points, effect per indicator, dispatch]
//   effect = number (reached in the last year, building up evenly) or array with one value per year after arrival
// An option with all-zero effects is the path history took (or the model baseline).
module.exports = {
berlin:{hue:'#D46A8C',role:'Adviser to Chancellor Brüning',when:'Berlin, 1930',goal:'Stop unemployment passing 5 million.',
 years:[1930,1931,1932,1933],
 ind:[['Unemployed',' m',[3.1,4.5,5.6,4.8],1],['Industrial production (1929 = 100)','',[87,70,58,66],0]],
 levers:[
  {n:'The budget',opts:[
   ['Cut spending, wages and benefits to balance the books',-20,[0,0],"History's choice. Every cut shrank demand and tax revenue, so the budget never balanced."],
   ['Hold spending steady and accept a deficit',10,[-0.9,8],'Demand stops falling so fast. Lenders grumble, but fewer firms close.'],
   ['Fund public works with central-bank credit',20,[-1.8,15],'The plan German trade unions proposed in 1932. Jobs return sooner. It works fully only if the gold rules are loosened.']]},
  {n:'The currency',opts:[
   ['Stay on gold at the old rate',-10,[0,0],"History's choice. Defending gold meant high interest rates in a depression."],
   ['Leave gold and let the mark fall, as Britain did in 1931',20,[-1.0,10],'Exports get cheaper and interest rates can fall. Britain began recovering within a year.'],
   ['Raise tariffs and block imports',-10,[0.3,-4],'Other countries retaliate. Export jobs vanish as fast as protected jobs are saved.']]}],
 echo:'The memory of inflation in 1923 and deflation in 1931 still shapes how Germany and Europe argue about debt. The 2008 rescue was designed by people who had studied these years.'},

riyadh:{hue:'#D9A441',role:'Energy adviser at the White House',when:'Washington, October 1973',goal:'Get through the embargo without double-digit inflation.',
 years:[1973,1974,1975,1976],
 ind:[['US inflation','%',[6.2,11.0,9.1,5.8],1],['US unemployment','%',[4.9,5.6,8.5,7.7],1]],
 levers:[
  {n:'Fuel prices',opts:[
   ['Freeze petrol prices and ration by queue',-20,[0,0],"History's choice. Queues around the block, and no reason for anyone to use less."],
   ['Let prices rise, send cash to low-income households, back efficiency',20,[[0.8,-0.5,-1.2],[0,-0.4,-0.8]],'Prices sting more at first. Then oil demand falls and the pressure eases. West Germany and Japan took this road.'],
   ['Subsidise fuel for everyone from the budget',-10,[[-1,0.5,1.5],[0,0,0.2]],'It feels good for a year. The bill is paid with borrowing and new money, and inflation returns.']]},
  {n:'Money',opts:[
   ['Ease to fight unemployment, then slam on the brakes',-10,[0,0],"History's stop-go. It delivered both high inflation and a deep recession."],
   ['Keep money steady and firm from the start',20,[[-1.5,-2.5,-2],[0.4,0.3,-0.5]],'A little more unemployment early, much less inflation, and a milder recession later.'],
   ['Print money to keep everyone in work',-20,[[2,5,7],[-0.5,-0.5,1]],"Britain's road to 24% inflation. Jobs are protected for a year, then lost anyway."]]}],
 echo:'Strategic oil reserves, fuel-economy rules and independent central banks all grew out of this shock. Governments reached for the same tools in 2022 and again in 2026.'},

london:{hue:'#5BA8C9',role:'Treasury adviser to the new Thatcher government',when:'London, 1979',goal:'Beat inflation without three million unemployed.',
 years:[1979,1980,1981,1982,1983,1984],
 ind:[['Inflation','%',[13.4,18.0,11.9,8.6,4.6,5.0],1],['Unemployment','%',[5.3,6.8,9.6,10.7,11.5,11.9],1]],
 levers:[
  {n:'Pace of the squeeze',opts:[
   ['Shock treatment: 17% interest rates and tax rises in the recession',5,[0,0],"History's choice. Inflation was beaten, at the price of three million unemployed."],
   ['Squeeze gradually over more years',20,[2.5,-3],'Inflation falls more slowly, to about 7% by 1984. Far fewer factories close for good. Economists still debate this one.'],
   ['Abandon the squeeze and boost demand',-20,[[3,6,8,9,10],[-0.5,-1.5,-1.5,-1,0]],'France tried it in 1981 and reversed within two years, after three devaluations.']]},
  {n:'North Sea oil money',opts:[
   ['Use it for day-to-day budgets',0,[0,0],"History's choice. Oil taxes paid for unemployment benefits and tax cuts."],
   ['Save it in a national fund and invest in new industries',20,[0,-1.2],'Norway started its fund in 1990 and now owns well over a trillion dollars of assets.'],
   ['Subsidise every loss-making factory to keep it open',-10,[1,-0.8],'Jobs are kept for a while. Then the money runs out and the factories are no more competitive.']]}],
 echo:"Britain's regional divide, its outsized financial sector and the argument over wasted oil wealth all trace back to these choices."},

washington:{hue:'#7DB36B',role:'Budget adviser in the Reagan White House',when:'Washington, 1981',goal:'End inflation without a mountain of debt.',
 years:[1980,1981,1982,1983,1984,1985],
 ind:[['Inflation','%',[13.5,10.3,6.2,3.2,4.3,3.6],1],['Unemployment','%',[7.1,7.6,9.7,9.6,7.5,7.2],1],['Deficit, % of GDP','%',[2.6,2.5,3.9,5.9,4.7,5.0],1]],
 levers:[
  {n:'Taxes and spending',opts:[
   ['A large tax cut plus a defence build-up',-10,[0,0,0],"History's choice. Revenue fell, spending rose, and the debt nearly tripled in the decade."],
   ['A smaller tax cut matched by spending savings',20,[0,0.3,-2.5],'Less of a sugar rush, but the deficit stays near 2.5% and interest rates can fall sooner.'],
   ['A second round of tax cuts: growth will pay for it',-20,[0.5,-0.3,2],'The first round did not pay for itself. The deficit heads for 7% of GDP.']]},
  {n:'The Federal Reserve',opts:[
   ["Back Volcker's 20% interest rates",10,[0,0,0],"History's choice. A brutal recession in 1982, then low inflation for a generation."],
   ['Force the Fed to cut rates early',-20,[[1,3,5,6,7],[-0.5,-1.5,-1,0,1],[0,0,0,0,0]],'Relief in 1982. Then inflation comes back and the whole fight has to be repeated.'],
   ['Tighten a little more slowly, with a tighter budget to help',10,[1.2,-1.2,-0.5],'A softer landing is possible if the budget does some of the work. Inflation takes a year or two longer to fall.']]}],
 echo:'Large peacetime deficits became normal in US politics from this point. Federal debt is now above 120% of GDP, and swings in the dollar still shake indebted countries.'},

havana:{hue:'#DB8355',role:'Economic adviser to the Cuban government',when:'Havana, 1990',goal:'Keep people fed as Soviet aid disappears.',
 years:[1990,1991,1992,1993,1994],
 ind:[['GDP (1989 = 100)','',[97,87,77,65,66],0],['Food per person, kcal a day (approx.)','',[2800,2500,2200,1900,1950],0]],
 levers:[
  {n:'At home',opts:[
   ['Ration what is left; open up only when there is no choice',0,[0,0],"History's choice. The fall stopped in 1994, after dollars, tourism and farmers' markets were allowed."],
   ["Allow farmers' markets and small businesses now",20,[9,350],'Food reaches the cities sooner. When Cuba did this in 1994, market stalls filled within weeks.'],
   ['Go further: private farms and firms, as Vietnam began in 1986',25,[14,500],'Vietnam went from food shortages to rice exporter in a few years. Cuba would still face the embargo, so the gain is smaller.']]},
  {n:'Abroad',opts:[
   ['Stay defiant and wait for a new patron',0,[0,0],"History's choice. Venezuela filled the gap after 2000, then collapsed too."],
   ['Offer compensation talks on the 1960 seizures to get the embargo eased',15,[5,150],'Uncertain. Washington tightened the embargo in 1992 and 1996. But settling claims is part of how Vietnam got its embargo lifted in 1994.'],
   ['Seize the few foreign joint ventures for quick cash',-20,[-6,-200],'Tourism and nickel, the only growing sectors, lose their investors.']]}],
 echo:'Cuba in 2026 still imports most of its food, suffers blackouts and has lost about a tenth of its people to emigration since 2021. The embargo is still in force.'},

buenosaires:{hue:'#9A84D1',role:'Adviser at the Economy Ministry',when:'Buenos Aires, early 2001',goal:'Avoid the crash without wrecking living standards.',
 years:[2000,2001,2002,2003],
 ind:[['Unemployment','%',[15,18,21.5,17],1],['Poverty rate','%',[29,38,57.5,48],1]],
 levers:[
  {n:'The budget',opts:[
   ['Zero deficit: cut public wages and pensions by 13%',-20,[0,0],"History's choice. Revenue fell faster than spending, and the default came anyway."],
   ['Protect wages and pensions; restructure the debt first',20,[[-1,-3,-2.5],[-3,-10,-9]],'Creditors take a loss early, before the country has burned through its reserves and its trust.'],
   ['Pay wages in freshly printed IOUs',-10,[[-0.5,0,0.5],[-1,1,2]],'Provinces did this with the patacón. It buys months and undermines the peg.']]},
  {n:'The peso',opts:[
   ['Defend one peso = one dollar to the end',-10,[0,0],"History's choice. It ended with frozen bank accounts and a 70% devaluation."],
   ['Leave the peg early, in an organised way, protecting small savers',20,[[0.5,-3,-2.5],[1,-9,-8]],'A hard first year, but no bank freeze and a faster export recovery.'],
   ['Replace the peso with the dollar completely',-5,[[0,-1,0.5],[0,-5,-2]],'Ecuador did this in 2000. No devaluation chaos, but the only way back to competitiveness is years of falling wages.']]}],
 echo:"Argentina has defaulted, inflated and cut in cycles ever since. Milei's 2024 chainsaw, the 2025 IMF and US rescue loans and the 2026 slowdown are the latest chapter."},

athens:{hue:'#CDB04A',role:'Adviser to the Greek finance minister',when:'Athens, spring 2010',goal:'Bring the debt under control without losing a generation.',
 years:[2009,2010,2011,2012,2013,2014],
 ind:[['Unemployment','%',[9.6,12.7,17.9,24.4,27.5,26.5],1],['Public debt, % of GDP','%',[127,146,172,160,177,180],1]],
 levers:[
  {n:'The debt',opts:[
   ['Take bailout loans and repay every creditor in full',-15,[0,0],"History's choice. The debt was restructured anyway in 2012, after two lost years."],
   ['Restructure the debt at the start, in 2010',20,[-2,-30],"The IMF's own review later said this should have happened. Less debt means smaller cuts are needed."],
   ['Default on everything and leave the euro',-10,[[2,5,4,1,-2],[-10,-40,-50,-50,-50]],'The debt shrinks, but banks collapse and imports of fuel and medicine are disrupted. A very rough ride with an uncertain end.']]},
  {n:'The cuts',opts:[
   ['Cut fast and deep, starting now',-15,[0,0],"History's choice. The economy shrank by a quarter and the debt ratio rose."],
   ['Cut more slowly and fix tax collection',20,[-5,-8],'A smaller recession means more tax revenue. The ratio improves from both ends.'],
   ['Make no adjustment at all',-20,[[-1,-1,0,2,3],[5,10,15,20,25]],'A year of calm. Then nobody will lend and the money runs out.']]}],
 echo:'Greek output was still below its 2008 peak in the mid-2020s, and hundreds of thousands of young Greeks emigrated. Europe loosened its budget rules in the 2020 pandemic partly because of this experience.'},

caracas:{hue:'#D0646E',role:'Adviser at Miraflores Palace',when:'Caracas, late 2014',goal:'Survive the oil crash without hyperinflation.',
 years:[2013,2014,2015,2016,2017,2018],
 ind:[['GDP (2013 = 100)','',[100,96,90,75,63,51],0],['Oil output, million barrels a day','',[2.7,2.7,2.6,2.4,2.0,1.4],0]],
 levers:[
  {n:'Money and prices',opts:[
   ['Keep price and currency controls; print money to cover the gap',-25,[0,0],"History's choice. Shelves emptied and inflation reached 130,000% in 2018."],
   ['One exchange rate, stop the printing, cash transfers for the poor',25,[22,0.2],'Painful price rises at first, then goods return to the shops. This is how other hyperinflations were ended.'],
   ['Cut all social spending overnight to match oil income',-10,[[-4,-3,2,6,8],[0,0,0,0.1,0.1]],'The printing stops, but the safety net disappears just as jobs and imports collapse.']]},
  {n:'The oil company',opts:[
   ['Drain PDVSA for cash and push out foreign partners',-15,[0,0],"History's choice. Without maintenance or expertise, output fell by half before any oil embargo."],
   ['Reinvest in the oil fields and keep the partners',20,[10,0.9],'Oil is 95% of your dollars. Protecting it protects everything else.'],
   ['Pre-sell future oil for loans today',-5,[2,0.1],'Venezuela did borrow this way from China. It helps for a year and mortgages the future.']]}],
 echo:"Almost eight million Venezuelans now live abroad. After Maduro's removal in January 2026 sanctions are easing and oil firms are returning, but rebuilding the industry will take years."},

abudhabi:{hue:'#4FB3A2',role:'Adviser to the ruler of Abu Dhabi',when:'Abu Dhabi, 1976',goal:'Turn an oil windfall into a lasting economy.',
 years:['1976','2000','2023'],
 ind:[['Oil share of the economy (rough estimate)','%',[65,35,25],1],['Savings fund, $ billion (rough estimate)','',[0,250,1000],0]],
 levers:[
  {n:'The windfall',opts:[
   ['Save a share abroad; spend the rest on ports, schools and airports',25,[0,0],"History's choice. ADIA became one of the largest funds on Earth."],
   ['Spend it all now on subsidies and public jobs',-20,[15,-850],'Life is easy until the 1986 oil crash, when there is nothing in reserve.'],
   ['Keep it in the palace accounts',-10,[10,-400],'Without a professional fund and clear rules, money leaks away.']]},
  {n:'Foreign investors',opts:[
   ['Free zones with full foreign ownership',20,[0,0],"History's choice. Jebel Ali opened in 1985 and became the region's main port."],
   ['Nationalise foreign firms to keep all the profit',-20,[20,-300],"Venezuela's road. Investment and know-how leave."],
   ['Allow foreigners only as minority partners',0,[8,-100],'The usual Gulf rule for decades. It slows diversification without stopping it.']]}],
 echo:'The UAE is now a trade and finance hub, though the 2026 Hormuz crisis shows how exposed it still is to Gulf shipping. Its wealth also rests on millions of migrant workers with few rights.'},

kyiv:{hue:'#6C98D6',role:'Adviser to the EU energy ministers',when:'Brussels, autumn 2022',goal:'Get Europe through the winter and off Russian gas.',
 years:[2021,2022,2023],
 ind:[['Eurozone inflation','%',[2.6,8.4,5.4],1],['Russian pipeline gas in EU imports','%',[40,20,8],1],['Eurozone growth','%',[5.9,3.5,0.5],0,1]],
 levers:[
  {n:'Households',opts:[
   ['A mix of price caps for all and targeted aid',5,[0,0,0],"History's mix. It prevented hardship but cost hundreds of billions, much of it going to households that did not need it."],
   ['Help only vulnerable households and firms; keep prices visible',20,[[0.3,-0.3],[0,-2],[-0.1,0.2]],'Cheaper for the budget, and everyone still has a reason to save gas.'],
   ['No help, and cut public spending to fight inflation',-20,[[-0.4,-0.8],[0,0],[-1.5,-1.2]],'The inflation came from a supply shock. This adds a recession and cold homes.']]},
  {n:'Supply',opts:[
   ['Replace Russian gas fast: LNG, storage, saving',20,[0,0,0],"History's choice. Storage was full before winter and the price fell back in 2023."],
   ['Drop the sanctions and keep buying Russian gas',-20,[[-1.5,-1],[15,30],[0.4,0.3]],'Cheaper energy this year. Europe stays dependent on a supplier that had already cut deliveries as a weapon.'],
   ['Order factories to shut to save gas',-10,[[0,0],[0,0],[-2,-1]],'Rationing by decree saves gas but destroys output that prices and saving could have protected.']]}],
 echo:"Europe now buys most of its gas as LNG, at higher prices than before 2021. In 2026 Ukraine's grain ports are blocked again, and food importers are watching wheat prices."},

tehran:{hue:'#D99445',role:'Central bank governor of an oil-importing country',when:'April 2026',goal:'Stop an oil shock turning into lasting inflation or a recession.',
 base:'Model baseline',model:1,
 years:['Feb 2026','Apr 2026','2027'],
 ind:[['Your inflation','%',[2,5,3.5],1],['Your unemployment','%',[5,5.4,6],1]],
 levers:[
  {n:'Interest rates',opts:[
   ['Hold rates; watch wages and expectations',20,[0,0],'The textbook answer to a supply shock when people still trust the inflation target.'],
   ['Cut rates sharply to protect growth',-10,[[0.5,3],[-0.2,-0.4]],'The 1970s mistake. A one-off price jump becomes lasting inflation.'],
   ['Raise rates hard right away',-15,[[-0.3,-1],[0.5,2.5]],'Inflation falls a little faster, at the cost of a recession nobody needed.']]},
  {n:'The government',opts:[
   ['Release oil reserves and help the hardest-hit households',20,[0,0],'The tools built after 1973, used as intended.'],
   ['Freeze fuel prices for everyone',-10,[[-0.8,0.6],[0,0.2]],'Prices look calmer for months. The cost lands on the budget, and demand for scarce oil stays high.'],
   ['Cut public spending to offset the oil bill',-15,[[-0.2,-0.4],[0.6,1.4]],'A second squeeze on households already paying more for energy.']]}],
 echo:'This one is your own present. Whatever you pay for transport, food and heating this year carries a share of the Hormuz shock.'},

geneva:{hue:'#B86FB0',role:'Chief adviser at the Geneva summit',when:'The near future',goal:'Write a three-year plan for a country with 90% debt, 8% inflation and 9% unemployment.',
 base:'If nothing changes',model:1,
 years:['Now','Year 1','Year 2','Year 3'],
 ind:[['Public debt, % of GDP','%',[90,93,96,99],1],['Unemployment','%',[9,9.2,9.4,9.5],1],['Inflation','%',[8,6,4.5,3.5],1]],
 levers:[
  {n:'The budget',opts:[
   ['Chainsaw: cut 5% of GDP in year one',-20,[[2,3,1],[3,3.5,2.5],[-1,-1.5,-1.5]],'Germany 1931, Greece 2010. The economy shrinks faster than the debt.'],
   ['A phased, believable plan that protects investment and the poorest',25,[[0,-3,-8],[-0.3,-1,-2],[0,0,0]],'Slow and unglamorous, and the pattern behind most successful adjustments.'],
   ['Spend more and have the central bank print the money',-25,[[-2,-4,-5],[-1,-0.5,2],[6,20,60]],"Venezuela 2014–18. The debt is inflated away along with everyone's savings."]]},
  {n:'The economy',opts:[
   ['Nationalise energy and shops; fix prices',-25,[[1,3,6],[0,2,4],[-3,10,30]],'Prices look lower for a year. Then goods disappear and the black market sets the real price.'],
   ['Keep trade open, protect investors, build savings rules',20,[[0,-1,-2],[-0.3,-1,-1.5],[0,-0.3,-0.5]],'The UAE and Norway approach, as far as your geopolitics allow.'],
   ['Build a tariff wall around the economy',-10,[[0,1,2],[-0.3,0.5,1],[1,2,2]],'Smoot-Hawley, 1930. Partners retaliate and prices rise.']]}],
 echo:'The next crisis is already on its way from somewhere on this map. You now know which questions to ask when someone offers a one-line solution.'}
};
