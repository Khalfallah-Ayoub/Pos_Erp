#!/bin/bash
export DATABASE_URL="postgresql://postgres:Ayoub%40100@localhost:5432/howchat?schema=public"
/home/ayoub-dev-sf/Desktop/Howchat/server/node_modules/.bin/prisma db push --skip-generate
