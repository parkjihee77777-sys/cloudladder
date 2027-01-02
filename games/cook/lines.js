// make_lines.py 가 만든다. 고칠 때는 그 파일을 고친다
const LINES = {
"xLo1": [
"chef",
"아직 모자라! 50밀리리터 눈금까지 채워!",
"Not enough yet! Fill it up to the 50 milliliter line!"
],
"xLo2": [
"chef",
"아직 모자라! 100밀리리터 눈금까지 채워!",
"Not enough yet! Fill it up to the 100 milliliter line!"
],
"xLo3": [
"chef",
"아직 모자라! 150밀리리터 눈금까지 채워!",
"Not enough yet! Fill it up to the 150 milliliter line!"
],
"xLo4": [
"chef",
"아직 모자라! 200밀리리터 눈금까지 채워!",
"Not enough yet! Fill it up to the 200 milliliter line!"
],
"xLo5": [
"chef",
"아직 모자라! 250밀리리터 눈금까지 채워!",
"Not enough yet! Fill it up to the 250 milliliter line!"
],
"xLo10": [
"chef",
"아직 모자라! 500밀리리터 눈금까지 채워!",
"Not enough yet! Fill it up to the 500 milliliter line!"
],
"xHi1": [
"chef",
"너무 많아! 50밀리리터 눈금까지 덜어 내!",
"That's too much! Take some out, down to the 50 milliliter line!"
],
"xHi2": [
"chef",
"너무 많아! 100밀리리터 눈금까지 덜어 내!",
"That's too much! Take some out, down to the 100 milliliter line!"
],
"xHi3": [
"chef",
"너무 많아! 150밀리리터 눈금까지 덜어 내!",
"That's too much! Take some out, down to the 150 milliliter line!"
],
"xHi4": [
"chef",
"너무 많아! 200밀리리터 눈금까지 덜어 내!",
"That's too much! Take some out, down to the 200 milliliter line!"
],
"xHi5": [
"chef",
"너무 많아! 250밀리리터 눈금까지 덜어 내!",
"That's too much! Take some out, down to the 250 milliliter line!"
],
"xHi10": [
"chef",
"너무 많아! 500밀리리터 눈금까지 덜어 내!",
"That's too much! Take some out, down to the 500 milliliter line!"
],
"yLo5": [
"chef",
"저울 좀 봐. 아직 모자라! 5그램이야!",
"Look at the scale. Not enough yet! 5 grams!"
],
"yLo10": [
"chef",
"저울 좀 봐. 아직 모자라! 10그램이야!",
"Look at the scale. Not enough yet! 10 grams!"
],
"yLo20": [
"chef",
"저울 좀 봐. 아직 모자라! 20그램이야!",
"Look at the scale. Not enough yet! 20 grams!"
],
"yLo30": [
"chef",
"저울 좀 봐. 아직 모자라! 30그램이야!",
"Look at the scale. Not enough yet! 30 grams!"
],
"yLo40": [
"chef",
"저울 좀 봐. 아직 모자라! 40그램이야!",
"Look at the scale. Not enough yet! 40 grams!"
],
"yLo60": [
"chef",
"저울 좀 봐. 아직 모자라! 60그램이야!",
"Look at the scale. Not enough yet! 60 grams!"
],
"yHi5": [
"chef",
"너무 많아! 5그램만 남게 덜어 내!",
"That's too much! Take some out until it's 5 grams!"
],
"yHi10": [
"chef",
"너무 많아! 10그램만 남게 덜어 내!",
"That's too much! Take some out until it's 10 grams!"
],
"yHi20": [
"chef",
"너무 많아! 20그램만 남게 덜어 내!",
"That's too much! Take some out until it's 20 grams!"
],
"yHi30": [
"chef",
"너무 많아! 30그램만 남게 덜어 내!",
"That's too much! Take some out until it's 30 grams!"
],
"yHi40": [
"chef",
"너무 많아! 40그램만 남게 덜어 내!",
"That's too much! Take some out until it's 40 grams!"
],
"yHi60": [
"chef",
"너무 많아! 60그램만 남게 덜어 내!",
"That's too much! Take some out until it's 60 grams!"
],
"wP": [
"chef",
"그건 덩어리야! 가루를 올려야지!",
"Those are chunks! Put powder on!"
],
"wC": [
"chef",
"그건 가루야! 덩어리를 올려야지!",
"That's powder! Put chunks on!"
],
"gHi20": [
"chef",
"덩어리가 너무 많아! 20그램만 남게 덜어 내!",
"Too many chunks! Take some out until it's 20 grams!"
],
"gHi30": [
"chef",
"덩어리가 너무 많아! 30그램만 남게 덜어 내!",
"Too many chunks! Take some out until it's 30 grams!"
],
"gHi40": [
"chef",
"덩어리가 너무 많아! 40그램만 남게 덜어 내!",
"Too many chunks! Take some out until it's 40 grams!"
],
"gHi60": [
"chef",
"덩어리가 너무 많아! 60그램만 남게 덜어 내!",
"Too many chunks! Take some out until it's 60 grams!"
],
"gLo20": [
"chef",
"덩어리가 모자라! 20그램까지 올려!",
"Not enough chunks! Put on 20 grams!"
],
"gLo30": [
"chef",
"덩어리가 모자라! 30그램까지 올려!",
"Not enough chunks! Put on 30 grams!"
],
"gLo40": [
"chef",
"덩어리가 모자라! 40그램까지 올려!",
"Not enough chunks! Put on 40 grams!"
],
"gLo60": [
"chef",
"덩어리가 모자라! 60그램까지 올려!",
"Not enough chunks! Put on 60 grams!"
],
"jA1": [
"chef",
"딸기청을 50밀리리터 눈금까지 채워!",
"Fill it with strawberry syrup up to the 50 milliliter line!"
],
"jB5": [
"chef",
"그 위에 우유를 250밀리리터 눈금까지 채워!",
"Now fill it with milk up to the 250 milliliter line!"
],
"jC5": [
"chef",
"이크, 내가 더 부어 버렸네! 250밀리리터 눈금까지 덜어 내!",
"Oops, I poured in too much! Take some out, down to the 250 milliliter line!"
],
"wJ": [
"chef",
"그건 우유야! 딸기청을 채워야지!",
"That's milk! Fill it with strawberry syrup!"
],
"wM": [
"chef",
"그건 딸기청이야! 우유를 채워야지!",
"That's strawberry syrup! Fill it with milk!"
],
"jHi5": [
"chef",
"컵에서 넘친다! 250밀리리터 눈금까지 덜어 내!",
"It's spilling over! Take some out, down to the 250 milliliter line!"
],
"jHi10": [
"chef",
"컵에서 넘친다! 500밀리리터 눈금까지 덜어 내!",
"It's spilling over! Take some out, down to the 500 milliliter line!"
],
"jLo5": [
"chef",
"에계, 한 모금이네! 250밀리리터 눈금까지 더 채워!",
"Aw, just one sip! Fill it up to the 250 milliliter line!"
],
"jLo10": [
"chef",
"에계, 한 모금이네! 500밀리리터 눈금까지 더 채워!",
"Aw, just one sip! Fill it up to the 500 milliliter line!"
],
"kM3": [
"chef",
"우유를 150밀리리터 눈금까지 채워!",
"Fill the milk up to the 150 milliliter line!"
],
"kP10": [
"chef",
"코코아 가루 10그램! 저울에 올려!",
"10 grams of cocoa powder! Put it on the scale!"
],
"kS10": [
"chef",
"이크, 가루를 쏟았네! 10그램만 남게 덜어 내!",
"Oops, I spilled more powder in! Take some out until it's 10 grams!"
],
"kC30": [
"chef",
"초콜릿 덩어리 30그램!",
"30 grams of chocolate chunks!"
],
"boil": [
"chef",
"냄비에 넣고 데운다! 보글보글!",
"Into the pot to warm up! Bubble, bubble!"
],
"kMhi3": [
"chef",
"으악, 끓어 넘친다! 우유를 150밀리리터 눈금까지 덜어 내!",
"Yikes, it's boiling over! Take out some milk, down to the 150 milliliter line!"
],
"kMhi6": [
"chef",
"으악, 끓어 넘친다! 우유를 300밀리리터 눈금까지 덜어 내!",
"Yikes, it's boiling over! Take out some milk, down to the 300 milliliter line!"
],
"kMlo3": [
"chef",
"숟가락이 안 빠져! 우유를 150밀리리터 눈금까지 더 채워!",
"My spoon is stuck! Fill the milk up to the 150 milliliter line!"
],
"kMlo6": [
"chef",
"숟가락이 안 빠져! 우유를 300밀리리터 눈금까지 더 채워!",
"My spoon is stuck! Fill the milk up to the 300 milliliter line!"
],
"kPhi5": [
"chef",
"에취! 가루가 너무 많아! 5그램만 남게 덜어 내!",
"Achoo! Too much powder! Take some out until it's 5 grams!"
],
"kPhi10": [
"chef",
"에취! 가루가 너무 많아! 10그램만 남게 덜어 내!",
"Achoo! Too much powder! Take some out until it's 10 grams!"
],
"kPhi20": [
"chef",
"에취! 가루가 너무 많아! 20그램만 남게 덜어 내!",
"Achoo! Too much powder! Take some out until it's 20 grams!"
],
"kPlo5": [
"chef",
"허옇잖아! 가루를 더 넣어! 5그램이야!",
"It's so pale! Add more powder! 5 grams!"
],
"kPlo10": [
"chef",
"허옇잖아! 가루를 더 넣어! 10그램이야!",
"It's so pale! Add more powder! 10 grams!"
],
"kPlo20": [
"chef",
"허옇잖아! 가루를 더 넣어! 20그램이야!",
"It's so pale! Add more powder! 20 grams!"
],
"fA2": [
"chef",
"밀가루 60그램 넣고, 우유를 100밀리리터 눈금까지 채워!",
"Put in 60 grams of flour powder, then fill the milk up to the 100 milliliter line!"
],
"fC20": [
"chef",
"초콜릿 덩어리 20그램! 반죽에 퐁당!",
"20 grams of chocolate chunks! Plop them in!"
],
"fry": [
"chef",
"프라이팬에 굽는다! 지글지글!",
"Into the pan! Sizzle, sizzle!"
],
"fWhi2": [
"chef",
"줄줄 흐른다! 우유를 100밀리리터 눈금까지 덜어 내!",
"It's so runny! Take out some milk, down to the 100 milliliter line!"
],
"fWlo2": [
"chef",
"돌처럼 딱딱해! 우유를 100밀리리터 눈금까지 더 채워!",
"It's hard as a rock! Fill the milk up to the 100 milliliter line!"
],
"fPhi60": [
"chef",
"너무 뻑뻑해! 밀가루를 60그램만 남게 덜어 내!",
"It's too thick! Take some flour out until it's 60 grams!"
],
"fPlo60": [
"chef",
"너무 얇아! 밀가루를 더 넣어! 60그램이야!",
"It's too thin! Add more flour! 60 grams!"
],
"fYes": [
"chef",
"폭신폭신! 팬케이크가 다 익었다!",
"So fluffy! The pancake is done!"
],
"fCut": [
"chef",
"이제 똑같이 넷으로 갈라!",
"Now cut it into four equal pieces!"
],
"fBig": [
"chef",
"이 조각이 더 크잖아! 똑같이 갈라!",
"This piece is bigger! Cut it equally!"
],
"d1": [
"chef",
"오늘은 딸기 우유 만드는 법을 배울 거야!",
"Today you'll learn how to make strawberry milk!"
],
"p1": [
"chef",
"딸기 우유는 한 컵에 200원이야!",
"Strawberry milk is 200 won a cup!"
],
"d2": [
"chef",
"오늘은 핫초코 만드는 법을 배울 거야!",
"Today you'll learn how to make hot chocolate!"
],
"p2": [
"chef",
"핫초코는 한 잔에 300원이야!",
"Hot chocolate is 300 won a cup!"
],
"d3": [
"chef",
"오늘은 팬케이크 만드는 법을 배울 거야!",
"Today you'll learn how to make a pancake!"
],
"p3": [
"chef",
"팬케이크는 한 판에 400원이야!",
"A pancake is 400 won!"
],
"jYes": [
"chef",
"휘리릭! 딸기 우유 완성!",
"Whoosh! Strawberry milk is ready!"
],
"kYes": [
"chef",
"후루룩! 따끈한 핫초코 완성!",
"Slurp! The hot chocolate is ready!"
],
"card": [
"chef",
"네 레시피 카드가 생겼어! 이제 가게 문을 열자!",
"You got a recipe card! Now let's open the shop!"
],
"sum1": [
"chef",
"문 닫자! 오늘 이만큼 벌었어! 내일은 핫초코야!",
"Closing time! Look how much we made today! Tomorrow, hot chocolate!"
],
"sum2": [
"chef",
"문 닫자! 오늘 이만큼 벌었어! 내일은 팬케이크야!",
"Closing time! Look how much we made today! Tomorrow, pancakes!"
],
"sum3": [
"chef",
"오늘 이만큼 벌었어! 이제 너도 주방장이야!",
"Look how much we made today! Now you're a chef too!"
],
"o11": [
"frog",
"딸기 우유 한 컵 줘!",
"One cup of strawberry milk, please!"
],
"o12": [
"bunny",
"우린 둘이야! 딸기 우유 두 컵 줘!",
"There are two of us! Two cups of strawberry milk, please!"
],
"o13": [
"hippo",
"난 목이 아주 말라! 딸기 우유 1리터 줘!",
"I'm so thirsty! I want 1 liter of strawberry milk!"
],
"o21": [
"cat",
"핫초코 한 잔 줘!",
"One hot chocolate, please!"
],
"o22": [
"bear",
"핫초코 한 잔 줘! 초콜릿 덩어리는 10그램 더 넣어 줘!",
"One hot chocolate, please! Add 10 more grams of chocolate chunks!"
],
"o23": [
"fox",
"딸기 우유 한 컵하고 핫초코 한 잔 줘!",
"One strawberry milk and one hot chocolate, please!"
],
"o24": [
"bunny",
"우린 둘이야! 핫초코 두 잔 줘!",
"There are two of us! Two hot chocolates, please!"
],
"o31": [
"bunny",
"팬케이크 한 판 줘! 똑같이 둘로 갈라 줘!",
"One pancake, please! Cut it into two equal pieces!"
],
"o32": [
"fox",
"핫초코 한 잔 줘! 코코아 가루는 5그램만 넣어 줘!",
"One hot chocolate, please! Put in only 5 grams of cocoa powder!"
],
"o33": [
"elephant",
"팬케이크 한 판, 똑같이 넷으로 갈라 줘! 딸기 우유도 한 컵!",
"One pancake, cut into four equal pieces! And one strawberry milk!"
],
"o34": [
"hippo",
"또 왔어! 딸기 우유 1리터 줘!",
"I'm back! 1 liter of strawberry milk, please!"
],
"how_frog": [
"frog",
"와, 맛있겠다! 얼마야?",
"Wow, yummy! How much is it?"
],
"how_bunny": [
"bunny",
"와, 맛있겠다! 얼마야?",
"Wow, yummy! How much is it?"
],
"how_hippo": [
"hippo",
"와, 맛있겠다! 얼마야?",
"Wow, yummy! How much is it?"
],
"how_cat": [
"cat",
"와, 맛있겠다! 얼마야?",
"Wow, yummy! How much is it?"
],
"how_bear": [
"bear",
"와, 맛있겠다! 얼마야?",
"Wow, yummy! How much is it?"
],
"how_fox": [
"fox",
"와, 맛있겠다! 얼마야?",
"Wow, yummy! How much is it?"
],
"how_elephant": [
"elephant",
"와, 맛있겠다! 얼마야?",
"Wow, yummy! How much is it?"
],
"bye_frog": [
"frog",
"개굴! 나 분홍색이 됐어!",
"Ribbit! I turned pink!"
],
"bye_bunny": [
"bunny",
"짠! 꿀꺽꿀꺽! 정말 맛있다!",
"Cheers! Glug, glug! So yummy!"
],
"bye_hippo": [
"hippo",
"꺼어억! 아, 시원하다!",
"Buuurp! Ahh, so good!"
],
"bye_cat": [
"cat",
"앗, 뜨거! 그래도 맛있어!",
"Ouch, hot! But so yummy!"
],
"bye_bear": [
"bear",
"와작와작! 덩어리가 최고야!",
"Crunch, crunch! Chunks are the best!"
],
"bye_fox": [
"fox",
"우아! 귀에서 김이 나!",
"Whoa! Steam is coming out of my ears!"
],
"bye_elephant": [
"elephant",
"뿌우! 온 가족이 배불러!",
"Toot! My whole family is full!"
],
"lJ": [
"chef",
"큰 통은 네 배야! 딸기청을 200밀리리터 눈금까지 채워!",
"The big jug is four times as big! Fill the strawberry syrup up to 200 milliliters!"
],
"lM": [
"chef",
"이제 우유를 1리터 눈금까지 채워!",
"Now fill the milk up to the 1 liter line!"
],
"vLo1": [
"chef",
"아직 모자라! 200밀리리터 눈금까지 채워!",
"Not enough yet! Fill it up to the 200 milliliter line!"
],
"vHi1": [
"chef",
"너무 많아! 200밀리리터 눈금까지 덜어 내!",
"That's too much! Take some out, down to the 200 milliliter line!"
],
"vLo5": [
"chef",
"아직 모자라! 1리터 눈금까지 채워!",
"Not enough yet! Fill it up to the 1 liter line!"
],
"vHi5": [
"chef",
"너무 많아! 1리터만 남게 덜어 내!",
"That's too much! Take some out until it's 1 liter!"
],
"c200": [
"chef",
"한 컵에 200원이야. 돈을 받아!",
"200 won a cup. Take the money!"
],
"c2x": [
"chef",
"한 컵에 200원! 두 컵이면 얼마일까?",
"200 won a cup! How much for two cups?"
],
"c4x": [
"chef",
"1리터는 네 컵이야! 한 컵에 200원이면 얼마일까?",
"1 liter is four cups! How much is it at 200 won a cup?"
],
"c300": [
"chef",
"한 잔에 300원이야. 돈을 받아!",
"300 won a cup. Take the money!"
],
"c23": [
"chef",
"200원 더하기 300원! 모두 얼마일까?",
"200 won plus 300 won! How much altogether?"
],
"c3x": [
"chef",
"한 잔에 300원! 두 잔이면 얼마일까?",
"300 won a cup! How much for two cups?"
],
"c400": [
"chef",
"한 판에 400원이야. 돈을 받아!",
"400 won for the pancake. Take the money!"
],
"c42": [
"chef",
"400원 더하기 200원! 모두 얼마일까?",
"400 won plus 200 won! How much altogether?"
],
"nLo200": [
"chef",
"아직 덜 받았어! 모두 200원이야!",
"Not enough yet! It's 200 won altogether!"
],
"nHi200": [
"chef",
"너무 많이 받았어! 200원만 받아!",
"That's too much! Take only 200 won!"
],
"nLo300": [
"chef",
"아직 덜 받았어! 모두 300원이야!",
"Not enough yet! It's 300 won altogether!"
],
"nHi300": [
"chef",
"너무 많이 받았어! 300원만 받아!",
"That's too much! Take only 300 won!"
],
"nLo400": [
"chef",
"아직 덜 받았어! 모두 400원이야!",
"Not enough yet! It's 400 won altogether!"
],
"nHi400": [
"chef",
"너무 많이 받았어! 400원만 받아!",
"That's too much! Take only 400 won!"
],
"nLo500": [
"chef",
"아직 덜 받았어! 모두 500원이야!",
"Not enough yet! It's 500 won altogether!"
],
"nHi500": [
"chef",
"너무 많이 받았어! 500원만 받아!",
"That's too much! Take only 500 won!"
],
"nLo600": [
"chef",
"아직 덜 받았어! 모두 600원이야!",
"Not enough yet! It's 600 won altogether!"
],
"nHi600": [
"chef",
"너무 많이 받았어! 600원만 받아!",
"That's too much! Take only 600 won!"
],
"nLo800": [
"chef",
"아직 덜 받았어! 모두 800원이야!",
"Not enough yet! It's 800 won altogether!"
],
"nHi800": [
"chef",
"너무 많이 받았어! 800원만 받아!",
"That's too much! Take only 800 won!"
],
"cov_milk": [
"chef",
"딸기 우유는 이제 척척 만드네! 내일은 카드를 덮고 만들어 보자!",
"You're so good at strawberry milk now! Tomorrow, let's cover the card!"
],
"cov_coco": [
"chef",
"핫초코는 이제 척척 만드네! 내일은 카드를 덮고 만들어 보자!",
"You're so good at hot chocolate now! Tomorrow, let's cover the card!"
],
"cov_pan": [
"chef",
"팬케이크는 이제 척척 만드네! 내일은 카드를 덮고 만들어 보자!",
"You're so good at pancakes now! Tomorrow, let's cover the card!"
],
"bell": [
"chef",
"다 됐으면 종을 쳐!",
"When it is ready, ring the bell!"
],
"ready": [
"chef",
"같은 시간 동안 어느 팀이 더 많이 버나 겨루자! 준비, 시작!",
"Which team can make more money in the same time? Ready, go!"
],
"win": [
"chef",
"우리 팀이 이만큼 벌었어! 우리가 이겼다!",
"Look how much our team made! We won!"
],
"lose": [
"chef",
"우리 팀이 이만큼 벌었어! 다음엔 더 벌자!",
"Look how much our team made! Let's make more next time!"
],
"even": [
"chef",
"똑같이 벌었어! 두 팀 다 대단해!",
"We made the same! Both teams are great!"
],
"mem": [
"chef",
"카드를 안 보고 만들면 팁을 받아! 생각이 안 나면 카드를 눌러!",
"Make it without the card and get a tip! If you forget, tap the card!"
],
"tip_frog": [
"frog",
"빨리 줘서 고마워! 팁 100원 더 줄게!",
"Thanks for being so quick! Here is a 100 won tip!"
],
"slow_frog": [
"frog",
"기다리다 배고파졌어! 음식값만 낼게!",
"I got so hungry waiting! I'll just pay for the food!"
],
"tip_bunny": [
"bunny",
"빨리 줘서 고마워! 팁 100원 더 줄게!",
"Thanks for being so quick! Here is a 100 won tip!"
],
"slow_bunny": [
"bunny",
"기다리다 배고파졌어! 음식값만 낼게!",
"I got so hungry waiting! I'll just pay for the food!"
],
"tip_cat": [
"cat",
"빨리 줘서 고마워! 팁 100원 더 줄게!",
"Thanks for being so quick! Here is a 100 won tip!"
],
"slow_cat": [
"cat",
"기다리다 배고파졌어! 음식값만 낼게!",
"I got so hungry waiting! I'll just pay for the food!"
],
"tip_bear": [
"bear",
"빨리 줘서 고마워! 팁 100원 더 줄게!",
"Thanks for being so quick! Here is a 100 won tip!"
],
"slow_bear": [
"bear",
"기다리다 배고파졌어! 음식값만 낼게!",
"I got so hungry waiting! I'll just pay for the food!"
],
"tip_fox": [
"fox",
"빨리 줘서 고마워! 팁 100원 더 줄게!",
"Thanks for being so quick! Here is a 100 won tip!"
],
"slow_fox": [
"fox",
"기다리다 배고파졌어! 음식값만 낼게!",
"I got so hungry waiting! I'll just pay for the food!"
],
"tip_elephant": [
"elephant",
"빨리 줘서 고마워! 팁 100원 더 줄게!",
"Thanks for being so quick! Here is a 100 won tip!"
],
"slow_elephant": [
"elephant",
"기다리다 배고파졌어! 음식값만 낼게!",
"I got so hungry waiting! I'll just pay for the food!"
],
"dbl": [
"chef",
"두 컵을 한 번에 만들려면 모두 두 배로 넣어!",
"To make two cups at once, double everything!"
],
"more": [
"chef",
"한 컵 더 만들자!",
"Let's make one more cup!"
],
"dbl2": [
"chef",
"두 잔을 한 번에 만들려면 모두 두 배로 넣어!",
"To make two mugs at once, double everything!"
],
"more2": [
"chef",
"한 잔 더 만들자!",
"Let's make one more mug!"
]
};
