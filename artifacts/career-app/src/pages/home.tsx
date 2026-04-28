import React, { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  useListCareers,
  useRecommendCareers,
  useExtractSkills,
  getListCareersQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Loader2,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Target,
  Compass,
  Wand2,
  ListOrdered,
  Save,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Home page.
 *
 * Two input modes:
 *   1. "Manual" — user types comma-separated skills + interests directly.
 *   2. "Free text" — user describes themselves in a sentence; we hit the
 *      /api/extract-skills NLP endpoint to pull recognized skills/interests
 *      out, then run the recommendation against those.
 *
 * On submit we call POST /api/recommend. If the user is logged in, the API
 * also persists the run to their history (shown on the Dashboard).
 */
export default function Home() {
  const { isAuthenticated } = useAuth();

  // --- Manual mode state ---
  const [skillsInput, setSkillsInput] = useState("");
  const [interestsInput, setInterestsInput] = useState("");

  // --- Free-text NLP mode state ---
  const [freeText, setFreeText] = useState("");
  const [extracted, setExtracted] = useState<{
    skills: string[];
    interests: string[];
  } | null>(null);
  const [mode, setMode] = useState<"manual" | "freetext">("manual");

  const resultsRef = useRef<HTMLDivElement | null>(null);

  const { data: careers, isLoading: isLoadingCareers } = useListCareers({
    query: { queryKey: getListCareersQueryKey() },
  });

  const recommend = useRecommendCareers();
  const extract = useExtractSkills();

  /** Run the recommendation using whichever mode is active. */
  const handleRecommend = () => {
    let skills: string[] = [];
    let interests: string[] = [];
    let rawInput: string | undefined;

    if (mode === "manual") {
      skills = skillsInput.split(",").map((s) => s.trim()).filter(Boolean);
      interests = interestsInput.split(",").map((s) => s.trim()).filter(Boolean);
    } else {
      // Use already-extracted values; if user hasn't extracted yet, do nothing.
      if (!extracted) return;
      skills = extracted.skills;
      interests = extracted.interests;
      rawInput = freeText;
    }

    if (skills.length === 0 && interests.length === 0) return;

    recommend.mutate({ data: { skills, interests, rawInput } });
  };

  /** Run the NLP extractor on the free-text box. */
  const handleExtract = async () => {
    if (!freeText.trim()) return;
    const result = await extract.mutateAsync({ data: { text: freeText } });
    setExtracted(result);
  };

  // Smooth-scroll the results into view as soon as they arrive.
  useEffect(() => {
    if (recommend.data && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [recommend.data]);

  const handleAddSkill = (skill: string) => {
    const current = skillsInput.split(",").map((s) => s.trim()).filter(Boolean);
    if (!current.includes(skill)) {
      setSkillsInput(current.length ? `${skillsInput}, ${skill}` : skill);
    }
  };

  // Pull a handful of unique skills from the catalog as click-to-add suggestions.
  const suggestedSkills = React.useMemo(() => {
    if (!careers) return [];
    return Array.from(new Set(careers.flatMap((c) => c.requiredSkills))).slice(0, 8);
  }, [careers]);

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20">
      <main className="container max-w-5xl mx-auto px-4 py-12 md:py-16 space-y-16">
        {/* Hero */}
        <section className="text-center space-y-6 max-w-2xl mx-auto">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-2 text-primary">
            <Compass className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground">
            Find your path forward
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
            Tell us what you know — in a list or in your own words — and we'll match
            you to real careers with a personalized roadmap to get there.
          </p>
          {!isAuthenticated && (
            <p className="text-sm text-muted-foreground">
              <Link
                href="/signup"
                className="underline underline-offset-4 hover:text-primary font-medium"
                data-testid="link-signup-prompt"
              >
                Sign up
              </Link>
              {" "}then{" "}
              <Link
                href="/login"
                className="underline underline-offset-4 hover:text-primary"
                data-testid="link-login-prompt"
              >
                log in
              </Link>{" "}
              to save your recommendations to your dashboard.
            </p>
          )}
        </section>

        {/* Input */}
        <section className="max-w-2xl mx-auto">
          <Card className="border-none shadow-xl bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6 md:p-8 space-y-6">
              <Tabs value={mode} onValueChange={(v) => setMode(v as "manual" | "freetext")}>
                <TabsList className="grid grid-cols-2 w-full">
                  <TabsTrigger value="manual" data-testid="tab-manual">Manual</TabsTrigger>
                  <TabsTrigger value="freetext" data-testid="tab-freetext">
                    <Wand2 className="w-3.5 h-3.5 mr-1.5" /> Describe yourself
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="manual" className="space-y-6 pt-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="skills"
                      className="text-base font-semibold flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                      What can you do?
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Comma-separated list of your current skills.
                    </p>
                    <Input
                      id="skills"
                      placeholder="e.g. JavaScript, Writing, Project Management"
                      value={skillsInput}
                      onChange={(e) => setSkillsInput(e.target.value)}
                      className="text-base py-6 bg-background"
                      data-testid="input-skills"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRecommend();
                      }}
                    />
                    {suggestedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        <span className="text-xs text-muted-foreground py-1">
                          Suggestions:
                        </span>
                        {suggestedSkills.map((skill) => (
                          <Badge
                            key={skill}
                            variant="secondary"
                            className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                            onClick={() => handleAddSkill(skill)}
                            data-testid={`suggestion-${skill}`}
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="interests"
                      className="text-base font-semibold flex items-center gap-2"
                    >
                      <Target className="w-4 h-4 text-primary" />
                      What do you care about?
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Topics or fields you're interested in.
                    </p>
                    <Input
                      id="interests"
                      placeholder="e.g. Education, Environment, Technology"
                      value={interestsInput}
                      onChange={(e) => setInterestsInput(e.target.value)}
                      className="text-base py-6 bg-background"
                      data-testid="input-interests"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRecommend();
                      }}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="freetext" className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="freetext"
                      className="text-base font-semibold flex items-center gap-2"
                    >
                      <Wand2 className="w-4 h-4 text-primary" />
                      Describe yourself in your own words
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      We'll automatically extract skills and interests from your text.
                    </p>
                    <Textarea
                      id="freetext"
                      placeholder="e.g. I love coding in JavaScript, building web apps with React, and I'm really curious about machine learning and design."
                      value={freeText}
                      onChange={(e) => setFreeText(e.target.value)}
                      className="text-base bg-background min-h-32"
                      data-testid="input-freetext"
                    />
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleExtract}
                    disabled={extract.isPending || !freeText.trim()}
                    className="w-full"
                    data-testid="button-extract"
                  >
                    {extract.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Extracting…
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-4 h-4 mr-2" /> Extract skills & interests
                      </>
                    )}
                  </Button>

                  {extracted && (
                    <div className="space-y-3 p-4 rounded-lg bg-muted border border-border/50">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
                          Detected skills
                        </p>
                        {extracted.skills.length === 0 ? (
                          <p className="text-sm text-muted-foreground italic">
                            No known skills detected. Try mentioning specific tools (e.g. "React", "SQL").
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {extracted.skills.map((s) => (
                              <Badge key={s} className="bg-emerald-100 text-emerald-800 border-none">
                                {s}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
                          Detected interests
                        </p>
                        {extracted.interests.length === 0 ? (
                          <p className="text-sm text-muted-foreground italic">
                            No interests detected — that's fine, skills are what matter most.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {extracted.interests.map((i) => (
                              <Badge key={i} variant="outline" className="border-primary/30">
                                {i}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              <Button
                onClick={handleRecommend}
                disabled={
                  recommend.isPending ||
                  (mode === "manual"
                    ? !skillsInput.trim() && !interestsInput.trim()
                    : !extracted ||
                      (extracted.skills.length === 0 && extracted.interests.length === 0))
                }
                className="w-full py-6 text-lg rounded-xl shadow-md transition-all active:scale-[0.98]"
                size="lg"
                data-testid="button-recommend"
              >
                {recommend.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing paths...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Get Recommendations
                  </>
                )}
              </Button>

              {isAuthenticated && (
                <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1">
                  <Save className="w-3 h-3" /> Saved to your dashboard automatically
                </p>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Results */}
        <div ref={resultsRef} className="scroll-mt-8" />
        {recommend.isError && (
          <div className="max-w-2xl mx-auto p-4 rounded-lg border border-destructive/30 bg-destructive/5 text-destructive text-sm">
            Something went wrong while generating recommendations. Please try again.
          </div>
        )}
        <AnimatePresence mode="wait">
          {recommend.data && (
            <motion.section
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
              data-testid="section-results"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold">Your Recommended Paths</h2>
                <p className="text-muted-foreground">
                  We considered {recommend.data.totalCareersConsidered} careers and found
                  these top matches for you.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recommend.data.recommendations.map((rec, index) => (
                  <motion.div
                    key={rec.career.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    data-testid={`card-recommendation-${rec.career.id}`}
                  >
                    <Card className="h-full flex flex-col hover-elevate transition-shadow border-primary/10">
                      <CardHeader>
                        <div className="flex justify-between items-start mb-2">
                          <CardTitle className="text-xl leading-tight">
                            {rec.career.name}
                          </CardTitle>
                          <div className="flex flex-col items-end">
                            <span className="text-2xl font-bold text-primary">
                              {rec.scorePercent}%
                            </span>
                            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                              Match
                            </span>
                          </div>
                        </div>
                        <Progress value={rec.scorePercent} className="h-2 bg-primary/10" />
                        <CardDescription className="pt-2 text-sm text-foreground/80">
                          {rec.career.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex-1 space-y-5">
                        <div className="p-3 bg-muted rounded-lg text-sm italic text-muted-foreground border border-border/50">
                          "{rec.explanation}"
                        </div>

                        {rec.matchedSkills.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              Skills you have
                            </h4>
                            <div className="flex flex-wrap gap-1.5">
                              {rec.matchedSkills.map((skill) => (
                                <Badge
                                  key={skill}
                                  variant="secondary"
                                  className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-none"
                                >
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {rec.missingSkills.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-amber-600" />
                              Skills to learn
                            </h4>
                            <div className="flex flex-wrap gap-1.5">
                              {rec.missingSkills.map((skill) => (
                                <Badge
                                  key={skill}
                                  variant="outline"
                                  className="border-amber-200 text-amber-800 bg-amber-50"
                                >
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {rec.career.roadmap?.length > 0 && (
                          <div className="space-y-2 pt-1">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                              <ListOrdered className="w-4 h-4 text-primary" />
                              Roadmap
                            </h4>
                            <ol className="space-y-2 text-sm">
                              {rec.career.roadmap.map((step, i) => (
                                <li key={i} className="flex gap-2">
                                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center">
                                    {i + 1}
                                  </span>
                                  <span className="text-foreground/80 leading-snug">{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <Separator className="my-8" />

        {/* Catalog */}
        <section className="space-y-8">
          <div className="space-y-2">
            <h3 className="text-2xl font-bold">Browse Career Catalog</h3>
            <p className="text-muted-foreground">
              Explore all available career paths and their requirements.
            </p>
          </div>

          {isLoadingCareers ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-48 rounded-xl bg-card border border-border animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {careers?.map((career) => (
                <Card
                  key={career.id}
                  className="bg-card/50 hover:bg-card transition-colors"
                  data-testid={`card-catalog-${career.id}`}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{career.name}</CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                      {career.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1">
                      {career.requiredSkills.slice(0, 3).map((skill) => (
                        <Badge
                          key={skill}
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0"
                        >
                          {skill}
                        </Badge>
                      ))}
                      {career.requiredSkills.length > 3 && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0 opacity-50"
                        >
                          +{career.requiredSkills.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
