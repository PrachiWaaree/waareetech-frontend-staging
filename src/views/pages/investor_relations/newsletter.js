"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { usePathname } from "next/navigation";
//
import {
    ErrorMessage,
    FormProvider,
    handleFormSubmit,
    RenderDynamicForm,
    generateFormSchema,
} from "@/components";

export const InvestorRelationPageNewsletter = ({
    data = {},
    slug = "newsletter",
}) => {
    const { heading, form } = data;

    const pathname = usePathname()?.split("/");
    const methods = useForm(generateFormSchema(form));

    const [error, setError] = useState(null);

    const onSubmit = methods["handleSubmit"](async (data) => {
        setError(null);

        let payload = {
            form_id: form?.id,
            page_id: pathname?.[pathname?.length - 1],
            fields: data,
        };

        const {
            status,
            message,
            data: returnedData,
            errors,
        } = await handleFormSubmit({ data: payload, methods: methods });

        if (!!status) {
            methods["clearErrors"]();
            methods["reset"]();
            return true;
        } else {
            setError(message);
            return false;
        }
    });

    return (
        <>
            <section className="sing_up_newsletter_main" id={slug}>
                <div className="custom-container">
                    <div className="sing_up_newsletter d-flex justify-content-center align-items-center text-center">
                        <div className="sing_up_newsletter_title">
                            <h2
                                className="fs-48 fw-300"
                                dangerouslySetInnerHTML={{ __html: heading }}
                            />
                        </div>

                        <FormProvider
                            methods={methods}
                            onSubmit={onSubmit}
                            style={{
                                width: "auto",
                            }}
                        >
                            {methods["formState"]["isSubmitSuccessful"] ? (
                                <p className="text-center text-success mb-3">
                                    Thank you for your interest in our
                                    newsletter!
                                </p>
                            ) : (
                                <>
                                    <RenderDynamicForm formData={form} />

                                    {!!error && (
                                        <ErrorMessage>{error}</ErrorMessage>
                                    )}
                                </>
                            )}
                        </FormProvider>
                    </div>
                </div>
            </section>
        </>
    );
};
