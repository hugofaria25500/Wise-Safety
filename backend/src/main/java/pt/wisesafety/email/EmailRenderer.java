package pt.wisesafety.email;

import java.util.Locale;
import java.util.Map;
import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

/** Turns a template name + params into subject, HTML and text, in the recipient's language. */
@Component
class EmailRenderer {

  private final SpringTemplateEngine engine;
  private final MessageSource messages;

  EmailRenderer(SpringTemplateEngine emailTemplateEngine, MessageSource messages) {
    this.engine = emailTemplateEngine;
    this.messages = messages;
  }

  RenderedEmail render(String template, String language, Map<String, String> params) {
    Locale locale = Locale.forLanguageTag(language);
    Context context = new Context(locale);
    context.setVariables(Map.copyOf(params));
    context.setVariable("language", language);
    String subject = messages.getMessage("email." + template + ".subject", null, locale);
    return new RenderedEmail(
        subject,
        engine.process(template + ".html", context),
        engine.process(template + ".txt", context));
  }

  record RenderedEmail(String subject, String html, String text) {}
}
