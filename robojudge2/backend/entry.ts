import {reviews} from './worker/reviews'
// Standalone API entry for local testing. The hosted app sends non-API
// requests to the Vinext renderer and exposes the same review handler.
export default {
 fetch(request: Request,env: Cloudflare.Env) {
  return reviews(request, env)
 }
}
