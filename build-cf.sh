ENCODED_TOKEN=$(echo -n "$AZURE_NPM_TOKEN" | base64 | tr -d '[:space:]')
FEED_BASE_URL="pkgs.dev.azure.com/Bright-HR/_packaging/Bright/npm"

echo "//$FEED_BASE_URL/registry/:username=Bright-HR" >> .npmrc
echo "//$FEED_BASE_URL/registry/:_password=$ENCODED_TOKEN" >> .npmrc
echo "//$FEED_BASE_URL/registry/:email=npm requires email to be set but doesn't use the value" >> .npmrc
echo "//$FEED_BASE_URL/:username=Bright-HR" >> .npmrc
echo "//$FEED_BASE_URL/:_password=$ENCODED_TOKEN" >> .npmrc
echo "//$FEED_BASE_URL/:email=npm requires email to be set but doesn't use the value" >> .npmrc

npm ci
npm run build