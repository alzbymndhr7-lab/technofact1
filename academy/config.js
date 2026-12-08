/* Techno Fact Academy — connection to the Supabase project.
   The anon key is public by design: the database only allows the exam functions. */
window.TFA_CONFIG = {
  SUPABASE_URL: "https://hzctuklsxhvciaxipptd.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh6Y3R1a2xzeGh2Y2lheGlwcHRkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1OTk5OTAsImV4cCI6MjExMjE3NTk5MH0.wXU5aY1gnHQSVcwMH2J_gbA_l7B-3jeTehpp29rZTmE"
};

/* EmailJS — sends the "you passed" email from the owner's Gmail.
   All three values are public by design; leave publicKey empty to turn emails off. */
window.TFA_EMAIL = {
  serviceId: "service_1m4vqm4",
  templateId: "template_egzr3bm",
  publicKey: "OG-0oQppvz2QWa64K"
};
