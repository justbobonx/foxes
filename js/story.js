/** Story page catalog. Game decides when to show. */

const StoryPages = {
  start: [
    { image: "images/fox.png", sizex: 64, sizey: 64, text:
`All the Foxes in the field

They love to hunt and play`
    },
    { image: "images/story_foxes_full_complete_board.png", sizex: 192, sizey: 192, text:
`But they each need their own space not in view of other foxes

And not too close!`
    },
    { image: "images/story_foxes_logic_x_0.png", sizex: 192, sizey: 192, text:
`The goal is to find all the foxes by first figuring out where they are not.

To do that we have to know the rules of the foxes...`
    },    
    { image: "images/story_foxes_full_complete_board.png", sizex: 192, sizey: 192, text:
`Only one fox per colored territory`
    },
    { image: "images/story_foxes_good.png", sizex: 192, sizey: 192, text:
`No fox can look at another fox in row or run

And no fox can sit next to another fox in any direction`
    },
    { image: "images/story_foxes_logic_x_0.png", sizex: 192, sizey: 192, text:
`So, we start with a blank board, and begin looking where by the rules, foxes can not be.`
    }, 
    { image: "images/story_foxes_logic_x_1.png", sizex: 192, sizey: 192, text:
`Tap to add an X wherever you think a fox is not.`
    },
    { image: "images/story_foxes_logic_x_1b.png", sizex: 192, sizey: 192, text:
`Keeping going until you've narrowed down that fox.`
    },
    { image: "images/story_foxes_logic_x_2.png", sizex: 192, sizey: 192, text:
`Double tap to add a fox.

(Make a mistake or change your mind?  Tap to remove an X or fox.)`
    },
    { image: "images/story_foxes_logic_x_3.png", sizex: 192, sizey: 192, text:
`Once we've found a fox, we now know even more places where other foxes can't be.`
    },
    { image: "images/story_foxes_logic_x_4.png", sizex: 192, sizey: 192, text:
`Keep going and we'll find more foxes!`
    },
    { image: "images/story_foxes_logic_x_5.png", sizex: 192, sizey: 192, text:
`More foxes, more spots they can't hide.`
    },
    { image: "images/story_foxes_logic_x_5b.png", sizex: 192, sizey: 192, text:
`There's another!`
    },
    { image: "images/story_foxes_logic_x_6.png", sizex: 192, sizey: 192, text:
`Keep going...`
    },
    { image: "images/story_foxes_logic_x_6b.png", sizex: 192, sizey: 192, text:
`And another one! 

Almost done.`
    },
    { image: "images/story_foxes_logic_x_7.png", sizex: 192, sizey: 192, text:
`Mark off those final few.`
    },
    { image: "images/story_foxes_logic_x_7b.png", sizex: 192, sizey: 192, text:
`And we did it!

All foxes found!`
    },    
    { image: "images/fox.png", sizex: 64, sizey: 64, text:
`Time to try it out yourself.

Remember the logic rules. And, there's a HINT button on the bottom if you get stuck. It will help teach you the logic.

Good luck!`
  }
 ],
  first_7: { image: "images/sizes.png", sizex: 64, sizey: 64, text:
`As the fields grow larger
that means more foxes

Always 1 per row, run, and territory`
  },
  first_pond: { image: "images/pond.png", sizex: 64, sizey: 64, text:
`Foxes don't go in ponds, but they can see over them` },
  first_river: { image: "images/stream.png", sizex: 64, sizey: 64, text:
`Rivers are just like ponds

Only longer` },
  first_wolf: { image: "images/wolf.png", sizex: 64, sizey: 64, text:
`The wolf is scary

No fox wants to be next to a wolf

But foxes love to taunt the wolf. They often sit right next to cave spaces where the wolf is not!` },
  first_bunny: { image: "images/bunny.png", sizex: 64, sizey: 64, text:
`The foxes have found a rabbits den

Foxes love to hunt rabbits

There will always be the most foxes that can fit around a rabbits den (that's two)` },
  first_hawk: { image: "images/hawk.png", sizex: 64, sizey: 64, text:
`A hawk stares down from the corner of the field

The hawk has a favorite fox and protects only it

There is always exactly one fox on the hawk's line`
  },
  first_trees: { image: "images/trees.png", sizex: 64, sizey: 64, text:
`Sometimes trees grow into a field from the sides

Trees block foxes view as well as movement

Unlike water, two foxes can sit on the same line if a tree sits between them blocking their view of each other
` },
  "L0": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`These foxes are breaking the rules!

No two foxes can share the same row, run, territory or be next to each other` },
  "L0.wolf": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`There is only one wolf in the caves` },
  "L1": { image: "images/prints.png", sizex: 64, sizey: 64, text: 
`There is no fox at that spot` },
  "L1.wolf": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`The wolf is not in that cave spot` },
  "L2.1.1": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`No other foxes can be in that row with the found fox` },
  "L2.1.2": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`No other foxes can be in that run with the found fox` },
  "L2.1.3": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`No other foxes around the found fox` },
  "L2.1.4": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`No other foxes can be in that territory with the found fox` },
  "L2.2.5": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`No more foxes can fit around the rabbits den

(it's always exactly two foxes)` },
  "L2.2.6": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`No other fox can be in the hawk's sight line

(always exactly one fox)` },
  "L2.2.7": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`Only one wolf in the caves and no foxes by the wolf` },
  "L3.1.1.a": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`All remaining open spots of this territory are on this line, so spots from any other territory on this line must be empty` },
  "L3.1.1.b": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`This line is all one territory so its fox must be on this line, so spots of this territory on other lines must be empty` },
  "L3.1.2": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`These spots could be seen by the fox of that territory no matter which spot it sits, so they must be empty.` },
  "L3.1.3.a": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`All remaining open spots of these two territories sit wholly on this group of two lines.

So spots from any other territory on this group of two lines must be empty.` },
  "L3.1.3.b": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`This group of two lines only holds remaining open spots for these two territories.

So the foxes of these two territories must be on these two lines and all the spots of these two territories on other lines must be empty.` },
  "L3.1.4.a": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`All remaining open spots of these three territories sit wholly on this group of three lines.

So spots from any other territory on this group of three lines must be empty.` },
  "L3.1.4.b": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`This group of three lines only holds remaining open spots for these three territories.

So the foxes of these three territories must be on these three lines and all the spots of these three territories on other lines must be empty.` },
  "L3.2.1.a": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`These two territories only have remaining open spots around the rabbits den.

So, spots from any other territory around the rabbits den must be empty.` },
  "L3.2.1.b": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`There are only two territories open around the rabbits den, so those foxes must be hunting the rabbits.

All other spots of those two territories that are not around the rabbits den must be empty.` },
  "L3.2.2.a": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`All remaining open spots for this territory are in the hawks line, so it must have its fox there.

So, all spots from other territories must be empty.` },
  "L3.2.2.b": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`The hawks line contains only one territory so its fox must be there, so any other spots of that territory must be empty` },
  "L3.2.3": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`Any spot that is next to all cave spots must be next to the wolf and so cannot contain a fox` },
    "L3.1.3.a.n": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`All remaining open spots of these two territories sit wholly on this group of two lines.

So spots from any other territory on this group of two lines must be empty.` },
  "L3.1.3.b.n": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`This group of two lines only holds remaining open spots for these two territories.

So the foxes of these two territories must be on these two lines and all the spots of these two territories on other lines must be empty.` },
  "L3.1.4.a.n": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`All remaining open spots of these three territories sit wholly on this group of three lines.

So spots from any other territory on this group of three lines must be empty.` },
  "L3.1.4.b.n": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`This group of three lines only holds remaining open spots for these three territories.

So the foxes of these three territories must be on these three lines and all the spots of these three territories on other lines must be empty.` },
  "L3.9.a": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`There is only one open spot left in this row.

A fox must be there!` },
  "L3.9.b": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`There is only one open spot left in this run.

A fox must be there!` },
  "L3.9.c": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`There is only one open spot left in this territory.

A fox must be there!` },
  "L4": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`Still stumped?

Then let's look for some fox tracks.

Here's a few spots a fox is not.` },
  "L5": { image: "images/prints.png", sizex: 64, sizey: 64, text:
`Still stumped?!

Well, here's the last spots of this territory where a fox is not.` },
  locked_path: { image: "images/fox.png", sizex: 64, sizey: 64, text:
`This path is still locked.

You need more \u2605s

Get \u2605s by completing more unlocked levels.` },
};

function Story() {}

Story.DEFAULT_SIZE = 64;

Story.isPage = function (p) {
  if (!p) return false;
  return !!(String(p.text || "").trim() || String(p.image || "").trim());
};

Story.normPage = function (p) {
  const x = p.sizex | 0;
  const y = p.sizey | 0;
  return {
    image: p.image || "",
    sizex: x > 0 ? x : y > 0 ? y : Story.DEFAULT_SIZE,
    sizey: y > 0 ? y : x > 0 ? x : Story.DEFAULT_SIZE,
    text: String(p.text || ""),
  };
};

Story.pages = function (id) {
  if (!id) return [];
  const entry = StoryPages[id];
  if (!entry) return [];
  const list = Array.isArray(entry) ? entry : [entry];
  const out = [];
  for (let i = 0; i < list.length; i++) {
    if (!Story.isPage(list[i])) continue;
    out.push(Story.normPage(list[i]));
  }
  return out;
};
