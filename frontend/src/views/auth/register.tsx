import {z} from 'zod';


const beneficiaryRegistrationSchema = z.object({
    name: z.string().trim()
})