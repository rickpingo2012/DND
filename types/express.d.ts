declare module "express" {
  import http from "http";

  export interface Request {
    body: any;
  }

  export interface Response {
    status(code: number): Response;
    json(body: any): Response;
  }

  export interface Express {
    use(...handlers: any[]): Express;
    get(path: string, handler: (req: Request, res: Response) => any): Express;
    post(path: string, handler: (req: Request, res: Response) => any): Express;
    listen(port: number, callback?: () => void): http.Server;
  }

  export default function express(): Express;

  export namespace express {
    export function json(): any;
  }
};
