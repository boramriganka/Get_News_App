// Source provenance data.
//
// `label`  — approximate political positioning, for diverse-perspective context
//            only. Not a credibility or quality judgment.
// `color`  — pill colour for the bias label.
// `note`   — neutral, factual `sourceProfileNote`: what the organisation *is*
//            (ownership, type, founding), never whether it is "reliable".
//            Surfaced in the SourceInfoPopover when the bias label is clicked.
export const BIAS_MAP = {
  "bbc-news":          { label: "Centre",       color: "#888888", note: "The BBC is the United Kingdom's public service broadcaster, founded in 1922 and funded primarily by a licence fee." },
  "cnn":               { label: "Centre-Left",  color: "#3B82F6", note: "CNN is a U.S. cable news network launched in 1980, owned by Warner Bros. Discovery." },
  "fox-news":          { label: "Right",        color: "#EF4444", note: "Fox News is a U.S. cable news channel launched in 1996, owned by Fox Corporation." },
  "the-guardian":      { label: "Left",         color: "#2563EB", note: "The Guardian is a British daily newspaper founded in 1821, owned by the Scott Trust." },
  "reuters":           { label: "Centre",       color: "#888888", note: "Reuters is an international news wire service founded in 1851, owned by Thomson Reuters." },
  "associated-press":  { label: "Centre",       color: "#888888", note: "The Associated Press is a U.S. not-for-profit news cooperative founded in 1846." },
  "the-washington-post": { label: "Centre-Left", color: "#3B82F6", note: "The Washington Post is a U.S. daily newspaper founded in 1877, owned by Nash Holdings (Jeff Bezos)." },
  "the-wall-street-journal": { label: "Centre-Right", color: "#F97316", note: "The Wall Street Journal is a U.S. business-focused daily founded in 1889, owned by News Corp." },
  "breitbart-news":    { label: "Right",        color: "#EF4444", note: "Breitbart News is a U.S. conservative opinion and news website founded in 2007." },
  "msnbc":             { label: "Left",         color: "#2563EB", note: "MSNBC is a U.S. cable news network launched in 1996, owned by NBCUniversal." },
  "npr":               { label: "Centre-Left",  color: "#3B82F6", note: "NPR is a U.S. non-profit public radio network founded in 1970, funded by member stations, sponsors, and grants." },
  "the-hill":          { label: "Centre",       color: "#888888", note: "The Hill is a U.S. political news outlet founded in 1994, covering Congress and policy." },
  "politico":          { label: "Centre",       color: "#888888", note: "Politico is a U.S. political journalism organisation founded in 2007, owned by Axel Springer." },
  "time":              { label: "Centre-Left",  color: "#3B82F6", note: "Time is a U.S. news magazine founded in 1923, owned by the Benioff family." },
  "the-economist":     { label: "Centre-Right", color: "#F97316", note: "The Economist is a London-based weekly founded in 1843, owned by The Economist Group." },
  "al-jazeera-english": { label: "Centre",      color: "#888888", note: "Al Jazeera English is a Qatar-based international news channel launched in 2006, funded by the Qatari government." },
  "buzzfeed":          { label: "Centre-Left",  color: "#3B82F6", note: "BuzzFeed is a U.S. digital media company founded in 2006." },
  "national-review":   { label: "Right",        color: "#EF4444", note: "National Review is a U.S. conservative editorial magazine founded in 1955." },
  "the-atlantic":      { label: "Centre-Left",  color: "#3B82F6", note: "The Atlantic is a U.S. magazine founded in 1857, majority-owned by Emerson Collective." },
  "bloomberg":         { label: "Centre",       color: "#888888", note: "Bloomberg is a U.S. financial news organisation founded in 1990, part of Bloomberg L.P." }
};
