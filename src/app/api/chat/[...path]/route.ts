import { forwardChat } from "@/server/infrastructure/chat";

/** A written answer can take the model close to half a minute. */
export const maxDuration = 30;

async function handle(request: Request, { params }: RouteContext<"/api/chat/[...path]">) {
  return forwardChat(request, (await params).path);
}

export { handle as DELETE, handle as GET, handle as POST };
