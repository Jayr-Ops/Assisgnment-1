import bookingDetails from '../testdata/booking_details.json';
import checkoutDetails from '../testdata/checkout_details.json';
import loginDetails from '../testdata/login_details.json';
import todoDetails from '../testdata/todo_details.json';

/** Gives the tests typed access to the JSON files in `testdata`. */
export class JsonReader {
  static booking_details() {
    return bookingDetails;
  }

  static login_details() {
    return loginDetails;
  }

  static checkout_details() {
    return checkoutDetails;
  }

  static todo_details() {
    return todoDetails;
  }
}
