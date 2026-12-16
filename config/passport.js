const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const {findOrCreateGoogleUser} = require("../services/userServices");

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL,
        },
        async (_accessToken, _refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value?.toLowerCase();

                if (!email) {
                    return done(new Error("Google did not provide an email"));
                }
                
                const user = await findOrCreateGoogleUser(profile, email);

                return done(null, user);
            } catch (error) {
                return done(error);
            }
        }
    )
);